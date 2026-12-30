INSERT INTO profiles (name, email, professional_title, bio)
VALUES
    ('Alex Kim', 'alex@example.com', 'Backend Developer', 'Node.js, Express and PostgreSQL developer.'),
    ('Maria Lee', 'maria@example.com', 'Frontend Developer', 'Builds responsive web interfaces with React and CSS.'),
    ('Daniel Park', 'daniel@example.com', 'Data Analyst', 'Works with SQL, Python and data visualization.')
ON CONFLICT (email) DO NOTHING;