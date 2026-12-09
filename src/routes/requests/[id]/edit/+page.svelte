<script lang="ts">
  import type { PageData } from './$types';
  import EditItem from '$lib/components/Serviceedit.svelte';
  
  let { data } = $props();
</script>

<EditItem 
  item={data.request}
  itemType="request"
  backLink={`/requests/${data.request.id}`}
/>

