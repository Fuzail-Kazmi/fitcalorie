export default defineEventHandler(async (event) => {
  const user = await getServerUser(event)
  if (!user) throw createError({ statusCode: 401 })

  const { message, mode = "log" } = await readBody(event)
  if (typeof message !== "string" || !message.trim() || message.length > 5000) {
    throw createError({ statusCode: 400, message: "message is required" })
  }
  if (mode !== "log" && mode !== "ideas") throw createError({ statusCode: 400, message: "Unknown chat mode" })

  const ai = getGeminiClient()
  const result = await withBackoff(() =>
    ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: message,
      config: mode === "ideas" ? {
        systemInstruction: "You are FitCalorie's meal ideas assistant. Suggest practical meals based on the ingredients, preferences and constraints in the request. Mark any nutrition figures as estimates. Answer briefly in the user's language. Never claim that a food has been logged.",
      } : {
        systemInstruction: SYSTEM_PROMPT,
        responseMimeType: "application/json",
        responseSchema: RESPONSE_SCHEMA,
      },
    }),
  )

  const answer = result.text?.trim()
  if (!answer) throw createError({ statusCode: 502, statusMessage: "Gemini returned an empty reply" })
  const raw = mode === "ideas" ? { reply: answer, items: [] } : JSON.parse(answer)

  const client = await getAuthedClient(event)

  let totals = null
  if (raw.items?.length > 0) {
    const profile = await client
      .from("profiles")
      .select("timezone")
      .eq("id", user.id)
      .maybeSingle()

    const timezone = profile.data?.timezone ?? "Europe/Berlin"
    const today = todayInTz(timezone)

    for (const it of raw.items) {
      await client.from("food_logs").insert({
        user_id: user.id,
        log_date: today,
        raw_message: message,
        food_name: it.food_name,
        grams: it.grams ?? null,
        calories: it.calories,
        protein_g: it.protein_g ?? 0,
        carb_g: it.carb_g ?? 0,
        fat_g: it.fat_g ?? 0,
        assumption: it.assumption ?? null,
      })
    }

    totals = await getTodayTotals(client, user.id, today)
  }

  // Persist the conversation (both sides, including non-food messages). The 1ms
  // offset keeps the assistant reply sorting after the user message.
  const ts = Date.now()
  await client.from("chat_messages").insert([
    {
      user_id: user.id,
      role: "user",
      content: message,
      items: null,
      created_at: new Date(ts).toISOString(),
    },
    {
      user_id: user.id,
      role: "assistant",
      content: raw.reply,
      items: raw.items?.length ? raw.items : null,
      created_at: new Date(ts + 1).toISOString(),
    },
  ])

  return { reply: raw.reply, items: raw.items ?? [], totals }
})
