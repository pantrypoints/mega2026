<script lang="ts">
  import type { PageData } from './$types';
  import ItemDetail from '$lib/components/Servicedetail.svelte';
  
  let { data } = $props();
  const { wish, isOwner, owner, currentUserId } = data;
</script>

<ItemDetail 
  item={wish}
  isOwner={isOwner}
  owner={owner}
  currentUserId={currentUserId}
  itemType="wish"
  backLink="/wishes"
  deleteAction="?/deleteWish"
  editLink={`/wishes/${wish.id}/edit`}
/>


