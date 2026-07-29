import mongoose from "mongoose";

const tableSchema = new mongoose.Schema({
    id: {type: String, required: true},
    tableName: {type: String, required: true},
    seed: {type: String, required: true},
});

const table = mongoose.model("table", tableSchema);
export default table;