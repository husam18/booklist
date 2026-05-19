<script lang="ts">
  import { goto } from "$app/navigation";
  import { Button } from "$components";
  import { getUserState, type OpenAiBook } from "$lib/state/user-state.svelte";
  import { convertFileToBase64 } from "$lib/utils/openai-helpers";
  import Icon from "@iconify/svelte";

  let userContext = getUserState();
  let isLoading = $state(false);
  let errorMessage = $state("");
  let recognizedBooks = $state<OpenAiBook[]>([]);
  let booksSuccessfullyAdded = $state(false);

  const maxFileSize = 10 * 1024 * 1024;

  function getValidImage(file: File | undefined) {
    if (!file || !file.type.startsWith("image/") || file.size > maxFileSize) {
      errorMessage = `Could not upload given file. Are you sure it's an image with a file size of less than 10MB?`;
      return null;
    }

    return file;
  }

  async function scanImage(file: File) {
    isLoading = true;
    errorMessage = "";

    try {
      const base64String = await convertFileToBase64(file);

      if (!base64String) {
        throw new Error("Could not read the image file.");
      }

      const response = await fetch("/api/scan-shelf", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ base64: base64String, mimeType: file.type }),
      });

      if (!response.ok) {
        const result = (await response.json().catch(() => null)) as {
          message?: string;
        } | null;

        throw new Error(result?.message || "The scan request failed.");
      }

      const result = (await response.json()) as { bookArray?: OpenAiBook[] };
      recognizedBooks = result.bookArray ?? [];
    } catch (error) {
      errorMessage =
        error instanceof Error
          ? error.message
          : "Error processing the uploaded file.";
    } finally {
      isLoading = false;
    }
  }

  async function handleFileSelect(e: Event) {
    const input = e.currentTarget as HTMLInputElement;
    const file = getValidImage(input.files?.[0]);

    if (file) {
      await scanImage(file);
    }

    input.value = "";
  }

  async function handleDrop(e: DragEvent) {
    e.preventDefault();

    const file = getValidImage(e.dataTransfer?.files[0]);

    if (file) {
      await scanImage(file);
    }
  }

  function removeBook(index: number) {
    recognizedBooks.splice(index, 1);
  }

  async function addAllBooks() {
    isLoading = true;
    errorMessage = "";

    try {
      await userContext.addBooksToLibrary(recognizedBooks);
      booksSuccessfullyAdded = true;
      goto("/private/dashboard");
    } catch (error: any) {
      errorMessage = error.message;
    } finally {
      isLoading = false;
    }
  }
</script>

<h2 class="mt-m mb-l">Take a picture to add books</h2>

{#if recognizedBooks.length === 0}
  <div class="upload-area">
    <div class="upload-container">
      {#if errorMessage}
        <h4 class="text-center mb-s upload-error">
          {errorMessage}
        </h4>
      {/if}

      {#if isLoading}
        <div class="spinner-container">
          <div class="spinner"></div>
          <p>Processing your books.</p>
        </div>
      {:else}
        <label
          class="dropzone-cover dropzone-books"
          ondrop={handleDrop}
          ondragover={(e) => e.preventDefault()}
        >
          <Icon icon="bi:camera-fill" width={"40px"} />
          <p>Drag a picture here or click to select a file</p>

          <input
            type="file"
            accept="image/*"
            onchange={handleFileSelect}
            class="file-input"
          />
        </label>
      {/if}
    </div>
  </div>
{:else if !booksSuccessfullyAdded}
  <div class="found-books">
    <table class="book-list mb-m">
      <thead>
        <tr>
          <th>Title</th>
          <th>Author</th>
          <th></th>
        </tr>
      </thead>

      <tbody>
        {#each recognizedBooks as book, index}
          <tr>
            <td>{book.bookTitle}</td>
            <td>{book.author}</td>
            <td>
              <button
                type="button"
                aria-label="Remove book"
                class="remove-book"
                onclick={() => removeBook(index)}
              >
                <Icon icon="streamline:delete-1-solid" width={"24"} />
              </button>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>

    <Button onclick={addAllBooks}>Add all books</Button>
  </div>
{:else}
  <h4>
    The selected {recognizedBooks.length} books have been added to your library.
  </h4>

  <Button href="/private/dashboard">Go to your library</Button>
{/if}

<style>
  .book-list {
    width: 800px;
    background-color: white;
    border-radius: 8px;
    border-collapse: collapse;
  }

  .book-list th {
    font-size: 22px;
    text-align: left;
    padding: 8px 16px;
    border-bottom: 3px solid black;
  }

  .book-list td {
    padding: 12px 16px;
    border-bottom: 1px solid rgb(205, 205, 205);
    font-size: 22px;
  }

  .book-list tr:last-child td {
    border-bottom: none;
  }

  :global(.remove-book svg) {
    color: red;
  }

  .upload-error {
    color: rgb(131, 0, 0);
  }

  .upload-area {
    display: flex;
    flex-direction: column;
    align-items: center;
    width: 100%;
  }

  .upload-container {
    width: 600px;
  }

  .spinner-container {
    display: flex;
  }

  .file-input {
    display: none;
  }

  .spinner {
    border: 4px solid rgba(0, 0, 0, 0.1);
    border-left-color: black;
    border-radius: 50%;
    width: 32px;
    height: 32px;
    display: inline-block;
    margin-right: 8px;
    animation: spin 0.5s linear infinite;
  }

  @keyframes spin {
    0% {
      transform: rotate(0deg);
    }

    100% {
      transform: rotate(360deg);
    }
  }

  .dropzone-books {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-width: 600px !important;
    min-height: 400px !important;
    flex: 0 !important;
    cursor: pointer;
  }
</style>
