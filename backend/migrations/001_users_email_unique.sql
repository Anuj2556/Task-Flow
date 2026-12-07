-- Back up the database and check for duplicate emails before applying:
-- SELECT email, COUNT(*) FROM users GROUP BY email HAVING COUNT(*) > 1;
-- Resolve any duplicates before running this migration.

SET @users_email_has_unique_index = (
    SELECT COUNT(*)
    FROM (
        SELECT index_name
        FROM information_schema.statistics
        WHERE table_schema = DATABASE()
          AND table_name = 'users'
          AND column_name = 'email'
          AND sub_part IS NULL
        GROUP BY index_name
        HAVING MIN(non_unique) = 0 AND COUNT(*) = 1
    ) AS email_unique_indexes
);

SET @email_index_migration = IF(
    @users_email_has_unique_index > 0,
    'SELECT ''users.email already has a single-column unique index'' AS migration_status',
    'ALTER TABLE users ADD UNIQUE KEY uq_users_email (email)'
);

PREPARE email_index_statement FROM @email_index_migration;
EXECUTE email_index_statement;
DEALLOCATE PREPARE email_index_statement;
