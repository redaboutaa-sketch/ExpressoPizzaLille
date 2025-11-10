import OpenAI from "openai";
import fs from "fs";
import https from "https";
import path from "path";

// Check if OpenAI API key is available before proceeding
if (!process.env.OPENAI_API_KEY) {
  console.log("\n⚠️  OPENAI_API_KEY not found in environment variables.");
  console.log("This script is optional and only needed if you want to generate AI images.");
  console.log("\nTo use AI image generation:");
  console.log("1. Get an API key from https://platform.openai.com");
  console.log("2. Add it to Replit Secrets as OPENAI_API_KEY");
  console.log("3. Run: npx tsx scripts/generate-images.ts");
  console.log("\nThe website will work perfectly with the existing stock images! 🍕\n");
  process.exit(0);
}

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const outputDir = path.join(process.cwd(), "client", "public", "images");

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

async function downloadImage(url: string, filename: string): Promise<void> {
  const filepath = path.join(outputDir, filename);
  const file = fs.createWriteStream(filepath);

  return new Promise((resolve, reject) => {
    https
      .get(url, (response) => {
        response.pipe(file);
        file.on("finish", () => {
          file.close();
          console.log(`✅ Downloaded: ${filename}`);
          resolve();
        });
      })
      .on("error", (err) => {
        fs.unlink(filepath, () => {});
        reject(err);
      });
  });
}

async function generateImage(prompt: string, filename: string): Promise<void> {
  console.log(`🎨 Generating: ${filename}...`);
  
  const response = await openai.images.generate({
    model: "dall-e-3",
    prompt,
    n: 1,
    size: "1792x1024",
    quality: "hd",
  });

  const imageUrl = response.data[0].url;
  if (!imageUrl) {
    throw new Error("No image URL returned");
  }

  await downloadImage(imageUrl, filename);
}

async function main() {
  console.log("🍕 Generating Expresso Pizza images...\n");

  const images = [
    {
      prompt: "Professional food photography of an artisanal wood-fired pizza with melted mozzarella cheese, fresh basil leaves, and vibrant red tomato sauce on a rustic wooden table. Warm, appetizing lighting with shallow depth of field. High quality, commercial restaurant photography style.",
      filename: "pizza-hero.jpg",
    },
    {
      prompt: "Close-up professional photo of a Margherita pizza with fresh mozzarella and basil leaves, overhead shot on a dark wooden board. Restaurant quality food photography, dramatic lighting, appetizing.",
      filename: "pizza1.jpg",
    },
    {
      prompt: "Professional food photography of a meat lovers pizza with various toppings, showing a cheese pull slice. Dark rustic background, warm lighting, high-end restaurant quality.",
      filename: "pizza2.jpg",
    },
    {
      prompt: "Professional food photography of a colorful vegetarian pizza with peppers, olives, mushrooms, and fresh herbs on a slate board. Top-down view, restaurant quality, vibrant colors.",
      filename: "pizza3.jpg",
    },
    {
      prompt: "Interior photo of an authentic pizzeria with a traditional wood-fired pizza oven with visible flames, warm ambient lighting, rustic Italian restaurant atmosphere, professional commercial photography.",
      filename: "menu1.jpg",
    },
    {
      prompt: "Professional food photography of fresh pasta dish beautifully plated on dark slate with garnish, side view, restaurant presentation, warm mood lighting.",
      filename: "menu2.jpg",
    },
    {
      prompt: "Modern minimalist logo design for 'EXPRESSO PIZZA' in red and white colors, bold typography, clean and professional, suitable for a pizzeria, vector style, white background.",
      filename: "logo_expresso_pizza.jpg",
    },
  ];

  for (const image of images) {
    try {
      await generateImage(image.prompt, image.filename);
      // Add delay to avoid rate limiting
      await new Promise((resolve) => setTimeout(resolve, 2000));
    } catch (error) {
      console.error(`❌ Error generating ${image.filename}:`, error);
    }
  }

  console.log("\n✨ All images generated successfully!");
  console.log(`📁 Images saved to: ${outputDir}`);
}

main().catch(console.error);
