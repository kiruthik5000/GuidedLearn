import router from "../routes/authRoutes.js";

console.log("Registered paths in authRoutes:");
router.stack.forEach(layer => {
    if (layer.route) {
        console.log(`Path: ${layer.route.path}, Methods: ${Object.keys(layer.route.methods)}`);
    }
});
process.exit(0);
