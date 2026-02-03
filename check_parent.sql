SELECT u.id, u.name, u.email, u.status, u.role, p.id as parent_id, p.name as parent_name
FROM users u
LEFT JOIN parents p ON u.id = p.userId
WHERE u.name LIKE '%Клусков%' OR u.name LIKE '%Лиза%'
LIMIT 10;
