<script lang="ts">
    import { Search, ArrowUpDown, Star, Tag }from '@lucide/svelte';
    import { goto } from '$app/navigation';
    import { m } from '$lib/paraglide/messages.js';

    let { items, search, sort, direction, error, basePath, title, createLabel, getDesc, user }: any = $props();

    let currentSearch = $state(search);
    
    // Determine if user is logged in
    let isLoggedIn = $derived(!!user);

    // Sync currentSearch if the user navigates
    $effect(() => {
        currentSearch = search;
    });

    function updateUrl(newParams: Record<string, string>) {
        const params = new URLSearchParams(window.location.search);
        Object.entries(newParams).forEach(([k, v]) => {
            if (v) params.set(k, v);
            else params.delete(k);
        });
        
        goto(`${basePath}?${params.toString()}`, { keepFocus: true });
    }

    const handleSearch = (e: SubmitEvent) => {
        e.preventDefault();
        updateUrl({ search: currentSearch });
    };
    
    const handleSort = (key: string) => {
        const newDir = (sort === key && direction === 'asc') ? 'desc' : 'asc';
        updateUrl({ sort: key, direction: newDir, search: currentSearch });
    };
</script>


<div class="min-h-screen bg-gray-50 p-4 sm:p-8 transition-colors">
    <div class="w-full max-w-6xl mx-auto space-y-8">
        <div class="bg-white p-6 rounded-3xl shadow-xl border-t-4 border-sky-500">
            <div class="flex flex-col sm:flex-row justify-between gap-4 mb-6">
                <h1 class="text-3xl font-black text-gray-800">{title}</h1>
                
                <!-- Only show create button if user is logged in -->
                {#if isLoggedIn}
                    <a href="{basePath}/new" class="bg-teal-500 hover:bg-teal-600 text-white font-bold px-6 py-3 rounded-xl shadow-lg transition transform hover:scale-105 text-center">
                        {createLabel}
                    </a>
                {/if}
            </div>

            <!-- Rest of your template remains the same -->
            <form onsubmit={handleSearch} class="flex flex-col sm:flex-row gap-4">
                <div class="relative flex-grow">
                    <input 
                        type="search" 
                        bind:value={currentSearch} 
                        placeholder={m.search_by()} 
                        class="w-full p-3 pl-10 border border-gray-300 rounded-xl bg-white text-gray-900 placeholder-gray-400 outline-none focus:ring-2 focus:ring-sky-500" 
                    />
                    <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                </div>
                <button type="submit" class="px-6 py-3 bg-sky-600 text-white rounded-xl font-bold hover:bg-sky-700 transition">
                    {m.search()}
                </button>
            </form>

            <div class="mt-6 flex flex-wrap gap-3 text-sm">
                <span class="font-bold text-gray-500 self-center">{m.sort_by()}:</span>
                {#each ['dateCreated', 'name', 'points'] as key}
                    <button onclick={() => handleSort(key)} 
                            class="px-4 py-2 rounded-full transition flex items-center gap-2 {sort === key ? 'bg-sky-100 text-sky-700' : 'bg-gray-100 text-gray-600'}">
                        {key === 'dateCreated' ? 'Newest' : key.charAt(0).toUpperCase() + key.slice(1)}
                        <ArrowUpDown size={14} />
                    </button>
                {/each}
            </div>
        </div>

        {#if error}<div class="p-4 bg-red-100 text-red-700 rounded-xl">{error}</div>{/if}

        <div class="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {#each items as item (item.id)}
                <a href="{basePath}/{item.id}">
                    <div class="bg-white rounded-2xl shadow-lg overflow-hidden transition transform hover:-translate-y-1 hover:shadow-2xl">
                        <div class="h-48 bg-gray-200">
                            <img src={item.mainPhoto || '/blank.jpg'} 
                              onerror={(e) => (e.currentTarget.src = '/blank.jpg')}
                              alt={item.name} 
                              class="w-full h-full object-cover" />
                        </div>

                        <div class="p-3 sm:p-6 space-y-2 sm:space-y-3">
                            <h3 class="text-base sm:text-xl font-bold text-black truncate">{item.name}</h3>
                            <p class="text-xs sm:text-sm text-gray-500 line-clamp-2">{item.headline}</p>
                            <div class="flex justify-between items-center pt-2 sm:pt-3 border-t">
                                <div class="flex items-center text-sm sm:text-lg font-black text-blue-600">
                                    <Star size={14} class="mr-1 fill-blue-200" /> {item.points} Points
                                </div>
                            </div>
                        </div>

                    </div>
                </a>
            {:else}
                <p class="col-span-full text-center py-20 text-gray-400">{m.nothing_found()}</p>
            {/each}
        </div>
    </div>
</div>