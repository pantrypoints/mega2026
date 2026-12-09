<script lang="ts">
  import { enhance } from '$app/forms';
  import { Save, Pencil, Megaphone, Sigma, ArrowLeft, Pen, Image, Tag, ChevronDown, Ruler }from '@lucide/svelte';
  import type { ActionData } from './$types';
  import * as m from '$lib/paraglide/messages';
  
  // Import HS Code data utilities
  import {
    getSortedChaptersList,
    hsChapters,
    getSubcategoriesForChapter,
    getDetailsForSubcategory
  } from '$lib/data/hsData';
  
  import ImageKit from 'imagekit-javascript';
  // import { PUBLIC_IMAGEKIT_URL_ENDPOINT, PUBLIC_IMAGEKIT_PUBLIC_KEY } from '$env/static/public';
  import { env } from '$env/dynamic/public';
  const { PUBLIC_IMAGEKIT_URL_ENDPOINT, PUBLIC_IMAGEKIT_PUBLIC_KEY } = env;

  // Props
  let { 
    form,
    itemType = 'product',
    redirectUrl
  }: {
    form: ActionData;
    itemType: 'product' | 'wish';
    redirectUrl: string;
  } = $props();

  // Image States
  let photoUrls = $state(['', '', '']);
  let uploadingIndices = $state(new Set<number>());
  let dragOverIndices = $state(new Set<number>());
  
  const ik = new ImageKit({
    urlEndpoint: PUBLIC_IMAGEKIT_URL_ENDPOINT,
    publicKey: PUBLIC_IMAGEKIT_PUBLIC_KEY,
  });

  async function processFile(file: File, index: number) {
    if (!file.type.startsWith('image/')) {
      alert("Please upload an image file");
      return;
    }
    
    if (file.size > 2000 * 1024) {
      alert("File too large (>2MB)");
      return;
    }
    
    uploadingIndices.add(index);
    
    try {
      const authRes = await fetch('/api/imagekit-auth');
      const authData = await authRes.json();
      
      const result = await ik.upload({
        file,
        fileName: `${itemType}_${Date.now()}_${index}`,
        ...authData
      });
      
      photoUrls[index] = result.url;
    } catch (err) {
      console.error(err);
      alert("Upload failed. Please try again.");
    } finally {
      uploadingIndices.delete(index);
    }
  }

  async function uploadPhoto(e: Event, index: number) {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    await processFile(file, index);
  }

  // Drag and drop handlers
  function handleDragOver(e: DragEvent, index: number) {
    e.preventDefault();
    e.stopPropagation();
    dragOverIndices.add(index);
  }

  function handleDragLeave(e: DragEvent, index: number) {
    e.preventDefault();
    e.stopPropagation();
    dragOverIndices.delete(index);
  }

  async function handleDrop(e: DragEvent, index: number) {
    e.preventDefault();
    e.stopPropagation();
    dragOverIndices.delete(index);
    
    const files = e.dataTransfer?.files;
    if (!files || files.length === 0) return;
    
    const file = files[0];
    await processFile(file, index);
  }

  // Paste handler for primary slot (optional: paste image from clipboard)
  async function handlePaste(e: ClipboardEvent, index: number) {
    const items = e.clipboardData?.items;
    if (!items) return;
    
    for (const item of items) {
      if (item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (file) {
          e.preventDefault();
          await processFile(file, index);
          break;
        }
      }
    }
  }

  // Form State
  let name = $state("");
  let headline = $state("");
  let description = $state("");
  let points = $state("");
  let measure = $state("");
  
  // HS Selection State
  let selectedChapter = $state('');
  let selectedSubcategory = $state('');
  let selectedDetail = $state('');

  // Generate the sorted list once
  const sortedChapters = getSortedChaptersList();

  // Derived Logic
  const availableSubcategories = $derived(
    selectedChapter ? getSubcategoriesForChapter(selectedChapter) : []
  );
  
  const availableDetails = $derived(
    selectedSubcategory ? getDetailsForSubcategory(selectedSubcategory) : []
  );

  const category = $derived.by(() => {
    if (selectedDetail) return selectedDetail;
    if (selectedSubcategory) return selectedSubcategory;
    return selectedChapter;
  });

  // Reset Functions
  function handleChapterChange() {
    selectedSubcategory = '';
    selectedDetail = '';
  }

  function handleSubcategoryChange() {
    selectedDetail = '';
  }

  // Translations
  const title = $derived(itemType === 'product' ? m.create_product() : m.create_wish());
  const backLink = $derived(itemType === 'product' ? '/products' : '/wishes');
  const productNameLabel = $derived(itemType === 'product' ? m.product_name() : m.wish_name());
</script>

<svelte:head>
  <title>{itemType === 'product' ? 'Create New Product' : 'Create New Wish'} - Circle App</title>
</svelte:head>




<div class="min-h-screen bg-sky-50 flex items-center justify-center p-4 transition-colors">
  <div class="w-full max-w-3xl bg-white p-8 sm:p-10 rounded-3xl shadow-2xl border-t-4 border-sky-500 transition-colors">

    <a href={backLink} class="inline-flex items-center text-sky-600 hover:text-sky-800 transition mb-6 font-medium">
      <ArrowLeft class="w-4 h-4 mr-1" />
      {itemType === 'product' ? m.back_to_products() : m.back_to_wishes()}
    </a>

    <h1 class="text-3xl font-extrabold text-gray-800 text-center mb-1">
      {title}
    </h1>
    
    {#if form?.message}
      <p class="text-sm bg-red-100 text-red-600 p-3 rounded-lg border border-red-300 mb-4">
        {form.message}
      </p>
    {/if}

    <form method="POST" use:enhance class="space-y-8">
      <input type="hidden" name="category" value={category} />

      <!-- Name -->
      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1" for="name">
          <Pencil class="w-4 h-4" />
          {productNameLabel}
          <span class="text-red-500">*</span>
        </label>
        <input
          type="text"
          id="name"
          name="name"
          bind:value={name}
          required
          placeholder={m.enter_name()}
          class="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-900 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
        />
      </div>

      <!-- Points and Measure Row -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <div>
          <label class="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1" for="points">
            <Sigma class="w-4 h-4" />
            {m.points()}
            <span class="text-red-500">*</span>
          </label>
          <input
            type="number"
            step="0.01"
            id="points"
            name="points"
            bind:value={points}
            required
            placeholder="0.00"
            class="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-900 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
          />
        </div>

        <div>
          <label class="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1" for="measure">
            <Ruler class="w-4 h-4" />
            {m.measure()}
            <span class="text-red-500">*</span>
          </label>
          <input
            type="text"
            id="measure"
            name="measure"
            bind:value={measure}
            required
            placeholder={m.measure_example()}
            class="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-900 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
          />
        </div>
      </div>

      <!-- Category Selection -->
      <div class="bg-gray-50 p-6 rounded-2xl border-2 border-dashed border-gray-200 transition-colors">
        <label class="block text-sm font-bold text-gray-700 mb-4 flex items-center gap-1">
          <Tag class="w-4 h-4" />
          {m.category()} -- {m.justselect()} 
        </label>

        <div class="mb-6">
          <label class="block text-xs font-semibold text-gray-500 uppercase mb-1">
            {m.category()}
          </label>
          <div class="relative">
            <select
              bind:value={selectedChapter}
              onchange={handleChapterChange}
              class="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-900 rounded-xl appearance-none pr-10 focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
            >
              <option value="">-- {m.select_category()} --</option>
              {#each sortedChapters as { code, name }}
                <option value={code}>{code} - {name}</option>
              {/each}
            </select>
            <ChevronDown class="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
          </div>
        </div>

        {#if selectedChapter}
          <div class="mb-6">
            <label class="block text-xs font-semibold text-gray-500 uppercase mb-1">
              Subcategory
            </label>
            <div class="relative">
              <select
                bind:value={selectedSubcategory}
                onchange={handleSubcategoryChange}
                class="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-900 rounded-xl appearance-none pr-10 focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
              >
                <option value="">-- {m.select_subcat()} --</option>
                {#each availableSubcategories as item}
                  <option value={item.code}>{item.code} - {item.name}</option>
                {/each}
              </select>
              <ChevronDown class="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            </div>
          </div>
        {/if}

        {#if selectedSubcategory && availableDetails.length > 0}
          <div class="mb-6">
            <label class="block text-xs font-semibold text-gray-500 uppercase mb-1">
              Specific Item
            </label>
            <div class="relative">
              <select
                bind:value={selectedDetail}
                class="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-900 rounded-xl appearance-none pr-10 focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
              >
                <option value="">-- {m.select_detail()} --</option>
                {#each availableDetails as item}
                  <option value={item.code}>{item.code} - {item.name}</option>
                {/each}
              </select>
              <ChevronDown class="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none" />
            </div>
          </div>
        {/if}

        <div class="mb-6 p-4 bg-white rounded-xl border border-sky-200 shadow-sm transition-colors">
          <div class="text-xs font-bold text-sky-600 uppercase tracking-wider mb-1">
            {m.selected_code()}
          </div>
          <div class="text-xl font-mono font-bold text-gray-900">
            {category || '---'}
          </div>
          {#if selectedChapter}
            <p class="text-sm text-gray-500 mt-1 italic">
              {hsChapters[selectedChapter]}
            </p>
          {/if}
        </div>

      </div>

      <!-- Headline -->
      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1" for="headline">
          <Megaphone class="w-4 h-4" />
          {m.headline()}
        </label>
        <input
          type="text"
          id="headline"
          name="headline"
          bind:value={headline}
          maxlength="100"
          placeholder={m.short_headline()}
          class="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-900 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
        />
      </div>

      <!-- Description -->
      <div>
        <label class="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-1" for="description">
          <Pen class="w-4 h-4" />
          {m.description()}
        </label>
        <textarea
          id="description"
          name="description"
          bind:value={description}
          rows="4"
          placeholder={m.add_details()}
          class="w-full px-4 py-3 border-2 border-gray-300 bg-white text-gray-900 rounded-xl focus:ring-2 focus:ring-sky-500 focus:border-transparent transition resize-none"
        ></textarea>
      </div>

      <!-- Image Upload Section -->
      <div>
        <h2 class="text-lg font-bold text-teal-700 flex items-center gap-2 mb-4">
          <Image class="w-5 h-5" />
          {m.image_urls()}
        </h2>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {#each [0, 1, 2] as i}
            <div class="space-y-2">
              <label class="block text-sm font-semibold text-gray-700">
                {i === 0 ? 'Primary Photo' : `Photo ${i + 1}`}
              </label>
              <!-- svelte-ignore a11y_no_static_element_interactions -->
              <div
                class="relative h-40 w-full rounded-xl border-2 border-dashed flex flex-col items-center justify-center overflow-hidden transition-all duration-200
                  {dragOverIndices.has(i)
                    ? 'bg-teal-50 border-teal-500 scale-[1.02] shadow-lg'
                    : 'bg-gray-100 border-gray-300'}"
                ondragover={(e) => handleDragOver(e, i)}
                ondragleave={(e) => handleDragLeave(e, i)}
                ondrop={(e) => handleDrop(e, i)}
                onpaste={(e) => handlePaste(e, i)}
                role="button"
                tabindex="0"
              >
                {#if photoUrls[i]}
                  <img src={photoUrls[i]} alt="Preview" class="w-full h-full object-cover" />
                  <button
                    type="button"
                    onclick={() => photoUrls[i] = ''}
                    class="absolute top-1 right-1 bg-red-500 text-white p-1 rounded-full text-xs hover:bg-red-600 transition z-10"
                    aria-label="Remove photo"
                  >
                    ✕
                  </button>
                {:else}
                  <div class="flex flex-col items-center gap-1 text-center px-2 pointer-events-none">
                    <Image class="w-8 h-8 text-gray-400" />
                    <p class="text-xs text-gray-500 font-medium">
                      {dragOverIndices.has(i) ? 'Drop here!' : 'Drag & drop, or click'}
                    </p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onchange={(e) => uploadPhoto(e, i)}
                    class="absolute inset-0 opacity-0 cursor-pointer"
                    aria-label={`Upload ${i === 0 ? 'primary' : `photo ${i + 1}`}`}
                  />
                {/if}
                {#if uploadingIndices.has(i)}
                  <div class="absolute inset-0 bg-white/80 flex flex-col items-center justify-center gap-2">
                    <div class="animate-spin rounded-full h-6 w-6 border-b-2 border-teal-500"></div>
                    <p class="text-xs text-teal-700 font-medium">Uploading...</p>
                  </div>
                {/if}
              </div>
              <input type="hidden" name="photo{i + 1}" value={photoUrls[i]} />
            </div>
          {/each}
        </div>
        <p class="text-xs text-gray-500 mt-3 italic">
          Tip: You can also paste an image from your clipboard (Ctrl/Cmd+V) while hovering over a slot.
        </p>
      </div>


<!-- Action Buttons -->
<div class="flex flex-col-reverse sm:flex-row gap-4 pt-4">
  <button type="submit" class="flex-1 bg-teal-500 hover:bg-teal-600 text-white font-bold py-4 rounded-2xl shadow-lg transition duration-300 transform hover:scale-[1.02] active:scale-95 flex items-center justify-center gap-2">
    <Save class="w-5 h-5" />
    {title}
  </button>
  <a href={backLink} class="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-bold py-4 rounded-2xl transition text-center flex items-center justify-center">
    {m.cancel()}
  </a>
</div>
    </form>
  </div>
</div>

