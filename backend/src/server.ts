import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import express from "express"
import apiRouter from "./routes/api.js"

const app = express()
const PORT = process.env.PORT ?? 3000

app.use(express.json())

app.use("/api", apiRouter)

const staticDir = process.env.STATIC_DIR
  ? path.resolve(process.env.STATIC_DIR)
  : path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../frontend/dist")

if (fs.existsSync(staticDir)) {
  app.use(express.static(staticDir))

  // SPA fallback to index.html
  app.use((req, res, next) => {
    if (req.method !== "GET" || req.path.startsWith("/api")) return next()
    res.sendFile(path.join(staticDir, "index.html"), (err) => {
      if (err) next(err)
    })
  })
}

app.listen(PORT, () => {
  console.log(`API server listening on http://localhost:${PORT}`)
})
