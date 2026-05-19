import { json, type RequestHandler } from "@sveltejs/kit";
import OpenAI from "openai";
import { OPENAI_API_KEY } from "$env/static/private";

const openai = new OpenAI({
  apiKey: OPENAI_API_KEY,
});

export const POST: RequestHandler = async ({ request }) => {
  const { base64, mimeType = "image/jpeg" } = await request.json();

  if (!base64) {
    return json({ message: "No image was uploaded." }, { status: 400 });
  }

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4.1-mini",
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: `In the given image there will be either one or many books displayed. Return valid JSON and nothing else.
Return an array in this exact shape, even if there is only one book visible:
[
  {
    "bookTitle": "Harry Potter and the Deathly Hallows",
    "author": "J.K. Rowling"
  }
]`,
            },
            {
              type: "image_url",
              image_url: {
                url: `data:${mimeType};base64,${base64}`,
                detail: "low",
              },
            },
          ],
        },
      ],
    });

    const bookArrayString = response.choices[0].message.content
      ?.replace(/```json|```/g, "")
      .trim();

    const parsedBooks = JSON.parse(bookArrayString || "[]");
    const bookArray = Array.isArray(parsedBooks) ? parsedBooks : [parsedBooks];

    return json({ bookArray });
  } catch (error) {
    console.error(error);

    const message =
      error instanceof Error
        ? error.message
        : "Could not scan the uploaded image.";

    return json(
      { message },
      { status: 500 }
    );
  }
};
