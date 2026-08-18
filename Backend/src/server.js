import dotenv from "dotenv";
dotenv.config();

import app from "./app.js";
import createTable from "./database/createTable.js";
const PORT = 3000;    
createTable();


app.listen(process.env.PORT || PORT, () => {
    console.log(`Server is running on port http://localhost:${PORT}`);
    
});

