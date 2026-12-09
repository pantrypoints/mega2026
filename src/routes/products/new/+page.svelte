<script lang="ts">
  import CreateItem from '$lib/components/Createitem.svelte';
  import type { ActionData } from './$types';
  
  let { form } = $props<{ form: ActionData }>();
</script>

<CreateItem 
  form={form}
  itemType="product"
  redirectUrl="/products"/>
