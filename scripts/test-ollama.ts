import fetch from "node-fetch";

async function testOllamaModel() {
  const baseUrl = "http://localhost:11434";
  const model = "gemma3:1b";

  console.log(`\n🧪 Testing Ollama Model: ${model}`);
  console.log(`📍 Endpoint: ${baseUrl}/api/generate\n`);

  const payload = {
    model: model,
    prompt: "Return ONLY JSON with keys subject and body for a cold email to a Head of Operations at a tech company.",
    stream: false,
    temperature: 0.4,
  };

  console.log("📤 Sending request...");
  console.log(`Payload:`, JSON.stringify(payload, null, 2));

  try {
    const startTime = Date.now();
    const response = await fetch(`${baseUrl}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      console.error(`❌ Error: ${response.statusText}`);
      return;
    }

    const data = await response.json();
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log(`\n✅ Response received in ${duration}s`);
    console.log(`\n📝 Model Output:\n`);
    console.log(data.response);
    console.log(`\n⏱️  Stats:`);
    console.log(`  - Prompt tokens: ${data.prompt_eval_count}`);
    console.log(`  - Response tokens: ${data.eval_count}`);
    console.log(`  - Total duration: ${(data.total_duration / 1e9).toFixed(2)}s`);
  } catch (err) {
    console.error(`❌ Request failed:`, err);
  }
}

testOllamaModel();
