// Generate insert statement
export function generateInsertStatement(requestBody, tableName) {
    const columns = [];
    const values = [];

    for (const key in requestBody) {
        columns.push(key);
        values.push(requestBody[key]);
        //console.log(`key: ${key} -value: ${requestBody[key]}`);
    }

    const sql = `INSERT INTO ${tableName} (${columns.join(', ')}) VALUES (${columns.map(column => '?').join(', ')});`

    console.log(sql);
    console.log(values);

    return {
        sql,
        values
    }
}


// Generate Update statement
export function generateUpdateStatement(requestBody, tableName, primaryKeyColumn, primaryKeyValue) {
    const columns = [];
    const values = [];

    for(const key in requestBody) {
        columns.push(key);
        values.push(requestBody[key]);
        //console.log(`key: ${key} -value: ${requestBody[key]}`);
    }

    const sql = `UPDATE ${tableName} SET ${columns.map(column => `${column}=?`).join(', ')} WHERE ${primaryKeyColumn} = ?;`
    values.push(primaryKeyValue);

    console.log(sql);
    console.log(values);

    return {
        sql,
        values
    }
}


// Generate Delete statement
export function generateDeleteStatement(tableName, primaryKeyColumn, primaryKeyValue) {
    const values = [primaryKeyValue];
    const sql = `DELETE FROM ${tableName} WHERE ${primaryKeyColumn} = ?;`;

    console.log(`deleted from ${tableName} WHERE ${primaryKeyColumn} = ${primaryKeyValue}`);

    return { sql, values };
}
