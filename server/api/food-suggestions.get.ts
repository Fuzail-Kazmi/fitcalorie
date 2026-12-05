type UsdaFood = {
  fdcId: number
  description: string
  foodNutrients: { nutrientId: number; value: number }[]
}

const searchUsda = defineCachedFunction(async (query: string) => {
  if (!process.env.FDC_API_KEY) {
    throw createError({ statusCode: 503, statusMessage: "Food search is not configured" })
  }
  const result = await $fetch<{ foods: UsdaFood[] }>("https://api.nal.usda.gov/fdc/v1/foods/search", {
    method: "POST",
    headers: { "X-Api-Key": process.env.FDC_API_KEY },
    body: { query, pageSize: 8, dataType: ["SR Legacy", "Survey (FNDDS)"] },
    retry: 0,
    timeout: 10000,
  }).catch((error) => {
    throw createError({ statusCode: error.response?.status === 429 ? 429 : 502, statusMessage: "Food search unavailable" })
  })

  return result.foods.flatMap((food) => {
    const value = (id: number) => food.foodNutrients.find((n) => n.nutrientId === id)?.value ?? null
    const calories = value(1008)
    if (calories === null) return []
    return [{ id: food.fdcId, food_name: food.description, calories, protein_g: value(1003), fat_g: value(1004), carb_g: value(1005) }]
  })
}, { name: "usda-food-search", maxAge: 3600 })

export default defineEventHandler(async (event) => {
  if (!await getServerUser(event)) throw createError({ statusCode: 401 })
  const { q } = getQuery(event)
  if (typeof q !== "string" || q.trim().length < 2 || q.length > 100) {
    throw createError({ statusCode: 400, statusMessage: "Enter a food name between 2 and 100 characters" })
  }
  return searchUsda(q.trim().toLowerCase())
})
