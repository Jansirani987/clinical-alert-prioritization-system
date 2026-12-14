# Clinical Alert Prioritization System – Database

## Overview
This folder contains SQL scripts for setting up the project's MySQL database.

## Files

- `schema.sql` – Creates the database and its three tables: patients, measurements, and alerts.
- `sample_data.sql` – Inserts fictional demonstration records.

## Database Setup

Run the following commands using the MySQL command-line client:

```bash
mysql -u root -p < database/schema.sql
mysql -u root -p clinical_alert_system < database/sample_data.sql
```

Enter your MySQL password when prompted.

## Important Notes

- Sample records are fictional and intended only for demonstration.
- These scripts do not contain an export of the original database.
- No real patient information or database credentials should be committed to this repository.
