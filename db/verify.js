import postgres from 'postgres';

/**
 * Verifies the PostgreSQL database connection and checks for the existence of the required Better Auth schema tables.
 *
 * This function attempts to connect to the PostgreSQL database using environment variables for configuration.
 * It checks for the presence of the following tables in the 'public' schema: 'user', 'session', 'account', and 'verification'.
 * If all tables are found, the function logs a success message and returns true.
 * If any table is missing or the connection fails, it logs detailed error messages and terminates the process.
 *
 * @async
 * @function verifyDatabaseConnection
 * @returns {Promise<boolean>} Returns true if the connection and schema validation are successful. Otherwise, the process exits.
 */
export const verifyDatabaseConnection = async () => {
  try {
    // Create a connection using environment variables
    const sql = postgres({
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT) || 5432,
      database: process.env.DB_NAME || 'app_db',
      username: process.env.DB_USER || 'app_user',
      password: process.env.DB_PASSWORD || 'app_password',
      max: 1, // Limit to 1 connection for verification
      connect_timeout: 5, // 5 second timeout
    });

    console.log('Testing PostgreSQL connection...');

    // Test the connection and verify Better Auth schema exists
    const result = await sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_name IN ('user', 'session', 'account', 'verification')
      ORDER BY table_name
    `;

    console.log('PostgreSQL connection successful. Checking Better Auth schema...');

    const expectedTables = ['account', 'session', 'user', 'verification'];
    const foundTables = result.map(row => row.table_name);

    if (foundTables.length === expectedTables.length &&
      expectedTables.every(table => foundTables.includes(table))) {
      console.log('Better Auth schema validation successful. All tables found.');
      await sql.end(); // Close the connection
      return true;
    } else {
      console.log('❌ Better Auth schema validation failed!');
      await sql.end();
      console.error('Failed to connect to database. Server cannot start without database connection.');
      console.error(`Database configuration: ${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`);
      console.error(`Missing Better Auth tables. Found: [${foundTables.join(', ')}], Expected: [${expectedTables.join(', ')}]`);

      if (process.env.ENVIRONMENT === 'development') {
        console.error('Development tips:');
        console.error('- Check if PostgreSQL is running locally or via Docker');
        console.error('- For Docker: npm run db:reset (to recreate with init.sql)');
        console.error('- Verify database credentials in .env file');
        console.error('- Make sure init.sql ran successfully during container startup');
      } else {
        console.error('Check database server status and Better Auth schema initialization.');
      }

      process.exit(1);
    }
  } catch (error) {
    console.log('❌ PostgreSQL connection failed!');
    console.error('Failed to connect to database. Server cannot start without database connection.');
    console.error(`Database configuration: ${process.env.DB_HOST}:${process.env.DB_PORT}/${process.env.DB_NAME}`);
    console.error(`Connection error: ${error.message}`);

    if (process.env.ENVIRONMENT === 'development') {
      console.error('Development tips:');
      console.error('- Check if PostgreSQL is running locally or via Docker');
      console.error('- For Docker: npm run db:up');
      console.error('- Verify database credentials in .env file');
    } else {
      console.error('Check database server status and connection credentials.');
    }

    process.exit(1);
  }
};

export default verifyDatabaseConnection;
