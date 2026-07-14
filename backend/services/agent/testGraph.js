import { graph } from "./graph/supervisor.graph.js";

async function run() {
    try {
        console.log("Compiling graph...");
        console.log("Graph imported successfully! No syntax errors.");
    } catch (err) {
        console.error("Error:", err);
    }
}
run();
