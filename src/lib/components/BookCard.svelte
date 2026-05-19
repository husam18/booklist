<script lang="ts">
  import type { Book } from "$lib/state/user-state.svelte";
  import StarRating from "./StarRating.svelte";

  interface BookCardProps {
    book: Book;
  }

  let { book }: BookCardProps = $props();

  let bookStatus = $derived(
    book.finished_reading_on
      ? "Finished"
      : book.started_reading_on
        ? "Currently reading"
        : "Not started"
  );
</script>

<a class="book-card" href={`/private/books/${book.id}`}>
  <div class="book-status">
    <span>{bookStatus}</span>
  </div>
  <div class="book-cover">
    {#if book.cover_image}
      <img src={book.cover_image} alt="" />
    {/if}
  </div>
  <div class="book-info">
    <h4>{book.title}</h4>
    <p class="mb-s">{book.author}</p>
    <StarRating isReadOnly={true} value={book.rating || 0} />
  </div>
</a>

<style>
  .book-card {
    position: relative;
    display: flex;
    flex-direction: column;
    width: 100%;
    min-width: 360px;
    width: 360px;
    height: 300px;
    max-width: 450px;
    border-radius: 12px;
    box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    color: white;
    text-decoration: none;
    text-align: left;
    background-color: rgb(4, 59, 92);
    overflow: hidden;
  }

  .book-cover {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    z-index: 0;
    background-color: rgb(4, 59, 92);
    border-radius: 12px;
  }

  .book-cover img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    border-radius: 12px;
  }

  .book-info {
    position: relative;
    z-index: 1;
    background: rgba(0, 0, 0, 0.4);
    height: 100%;
    width: 100%;
    padding: 60px 16px 0 16px;
    border-radius: 12px;
  }

  .book-info h4 {
    font-family: "EB Garamond", serif;
  }

  .book-info p {
    font-size: 14px;
    font-weight: 400;
    font-style: italic;
  }

  .book-status {
    position: absolute;
    z-index: 2;
    top: 16px;
    right: 0;
    padding: 4px 8px;
    width: auto;
    background-color: rgba(4, 59, 92, 0.7);
  }
</style>
