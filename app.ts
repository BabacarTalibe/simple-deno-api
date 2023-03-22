import { Application, Router } from "https://deno.land/x/oak@v12.1.0/mod.ts"
import { Handlebars } from "https://deno.land/x/handlebars@v0.9.0/mod.ts"

const app = new Application()
const router = new Router()
const hbs = new Handlebars()

const DEFAULT_TEXT = `Quam sed autem blanditiis libero sed dolor voluptate optio. Qui quisquam est ratione. Odio et reprehenderit
dolorem dolorum iusto non qui. Consequatur neque iusto est consectetur tempora quisquam temporibus minus.
Vitae ipsa aut voluptatem in qui.`

function getEnvOrDefault(variable: string, defaultValue: string): string {
  const value = Deno.env.get(variable)
  if (value) {
    return value
  }
  return defaultValue
}

function validateNumber(input: string): number {
  const i = parseInt(input, 10)
  if (isNaN(i)) {
    return 1
  }
  return i
}

router.get(`/`, async (ctx) => {
  const baseTextSize = validateNumber(getEnvOrDefault("TEXT_SIZE", "12"))
  const data = {
    "backgroundColor": getEnvOrDefault("BACKGROUND_COLOR", "white"),
    "textColor": getEnvOrDefault("TEXT_COLOR", "black"),
    "titleSize": baseTextSize * 3,
    "textSize": baseTextSize * 2,
    "smallTextSize": baseTextSize,
    "title": getEnvOrDefault("TITLE", "Lorem Ipsum"),
    "text": getEnvOrDefault("TEXT", DEFAULT_TEXT),
    "now": (new Date()).toUTCString(),
    "hostname": Deno.hostname()
  }
  console.log('Sending some data')
  ctx.response.body = await hbs.renderView("index", data)
})

app.use(router.routes())
console.log(`Now listening on http://0.0.0.0:8080`)
await app.listen("0.0.0.0:8080")
