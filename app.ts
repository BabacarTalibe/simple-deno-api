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

function randomNumberBetween(min: number, max: number): number {
  return Math.round(Math.random() * (max - min) + min)
}

function log(name: string, message: string, level: string): void {
  const obj = {
    "asctime": (new Date()).toISOString(),
    "name": name,
    "levelname": level,
    "message": message
  }
  console.log(`[${obj.asctime}] ${obj.levelname} ${obj.name}: ${obj.message}`)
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
  log('simpleapi.root', 'Sending some data', 'INFO')
  ctx.response.body = await hbs.renderView("index", data)
})

router.get(`/unstable`, (ctx) => {
  const rnd = randomNumberBetween(0, 3)
  const response = `Response: ${rnd}`
  ctx.response.body = response
  switch (rnd) {
    case 1:
      ctx.response.status = 200
      log('simpleapi.unstable', response, 'INFO')
      break
    case 2:
      ctx.response.status = 404
      log('simpleapi.unstable', response, 'WARNING')
      break
    default:
      ctx.response.status = 500
      log('simpleapi.unstable', response, 'ERROR')
      break
  }
})

app.use(router.routes())
console.log(`Now listening on http://0.0.0.0:8080`)
await app.listen("0.0.0.0:8080")
