<script lang="ts">
import { ArrowLeft, Star, Tag, Ruler, Handshake, Edit, Trash2, Package }from '@lucide/svelte';
import { m } from '$lib/paraglide/messages.js';
import { scale } from 'svelte/transition';
import { enhance } from '$app/forms';

let { 
    item, 
    isOwner, 
    owner, 
    currentUserId, 
    itemType, 
    backLink, 
    editLink, 
    deleteAction, 
    getDescription = null, 
    buildTransactionParams = null 
}: {
    item: any; 
    isOwner: boolean; 
    owner: any; 
    currentUserId: string; 
    itemType: 'product' | 'wish' | 'service' | 'request'; 
    backLink: string; 
    editLink: string; 
    deleteAction: string; 
    getDescription?: ((code: string) => string) | null; 
    buildTransactionParams?: ((item: any) => URLSearchParams) | null;
} = $props();

// Image Gallery State
let currentPhoto = $state(item.photos?.[0] || '/blank.jpg');
function handleThumbnailClick(url: string) {
    currentPhoto = url;
}



// Amount Modal State
let isAmountModalOpen = $state(false);
let newAmount = $state(item.amount || 0);

function closeAmountModal() {
    isAmountModalOpen = false;
    newAmount = item.amount || 0; // reset on close
}


// Transaction params builder
function defaultBuildTransactionParams(item: any): URLSearchParams {
    const params = new URLSearchParams();
    params.set('initial', itemType === 'wish' ? 'w' : 'p');
    params.set('initialid', item.id);
    params.set('name', item.name);
    params.set('points', String(item.points));
    params.set('measure', item.measure || '');
    params.set('category', item.category);
    params.set('photo', item.photos?.[0] || '');
    params.set('giverId', item.userId);
    return params;
}

const transactionParams = (buildTransactionParams || defaultBuildTransactionParams)(item);
const transactionHref = `/transactions/new?${transactionParams.toString()}`;

const labels = {
    product: { back: m.back_to_products(), type: 'Product', typeLower: 'product', action: m.barter_do() },
    wish: { back: m.back_to_wishes(), type: 'Wish', typeLower: 'wish', action: m.barter_do() },
    service: { back: m.back_to_services(), type: 'Service', typeLower: 'service', action: m.barter_do() },
    request: { back: m.back_to_requests(), type: 'Request', typeLower: 'request', action: m.barter_do() }
}[itemType] || { back: 'Back', type: 'Item', typeLower: 'item', action: 'Exchange' };


// Use $derived so these update automatically when the 'item' prop changes
const lastUpdated = $derived(item.dateAmountChange 
    ? new Date(item.dateAmountChange).toLocaleDateString() 
    : 'Never');
</script>



<svelte:head>
    <title>{item.name} - Circle App</title>
</svelte:head>

{#if isAmountModalOpen}
<div class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm transition-all duration-300" onclick={closeAmountModal}>
    <div class="w-full max-w-sm bg-white rounded-2xl shadow-2xl p-6" onclick={(e) => e.stopPropagation()}>
        <h2 class="text-xl font-bold text-gray-800 mb-2">Update Inventory Amount</h2>
        <p class="text-sm text-gray-500 mb-6">Enter the current available stock for {item.name}.</p>
        
        <form method="POST" action="?/updateAmount" use:enhance={() => {
            return async ({ update }) => {
                await update();
                closeAmountModal();
            };
        }}>
            <input type="hidden" name="productId" value={item.id} />
            
            <div class="mb-6">
                <label class="block text-xs font-bold uppercase text-gray-500 mb-2">
                    Available Amount
                </label>
                <input 
                    type="number" 
                    name="amount" 
                    step="0.01"
                    bind:value={newAmount} 
                    required 
                    class="w-full px-4 py-3 rounded-lg bg-gray-100 border border-gray-300 text-gray-900 focus:outline-none focus:ring-2 focus:ring-teal-500 text-lg font-semibold"
                />
            </div>

            <div class="flex gap-3">
                <button type="submit" class="flex-1 bg-teal-600 hover:bg-teal-700 text-white font-bold py-2.5 rounded-xl transition duration-200">
                    Save
                </button>
                <button type="button" onclick={closeAmountModal} class="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold py-2.5 rounded-xl transition duration-200">
                    Cancel
                </button>
            </div>
        </form>
    </div>
</div>
{/if}



<div class="min-h-screen bg-sky-50 flex flex-col items-center p-4 sm:p-8 transition-colors">
    <div class="w-full max-w-4xl bg-white p-6 sm:p-10 rounded-3xl shadow-2xl border-t-4 border-sky-500">
        
        <a href={backLink} class="inline-flex items-center text-sky-600 hover:text-teal-800 transition mb-6 font-medium">
            <ArrowLeft class="w-4 h-4 mr-1" /> {labels.back}
        </a>

        <div class="flex items-start justify-between gap-4 mb-2">
            <h1 class="text-4xl font-extrabold text-gray-900">{item.name}</h1>
            
            {#if isOwner}
                <div class="flex space-x-3 mt-1">
                    <a href={editLink} class="flex items-center justify-center p-2 bg-sky-100 text-sky-600 rounded-full shadow-md hover:bg-sky-200 transition">
                        <Edit class="w-5 h-5" />
                    </a>
                    <form method="POST" action={deleteAction} onsubmit={() => confirm(`Delete this ${labels.typeLower}?`)} use:enhance>
                        <button type="submit" class="flex items-center justify-center p-2 bg-red-100 text-red-600 rounded-full shadow-md hover:bg-red-200 transition">
                            <Trash2 class="w-5 h-5" />
                        </button>
                    </form>
                </div>
            {/if}
        </div>

        <p class="text-xl font-semibold text-sky-600 mb-8">{item.headline}</p>

        <div class="grid grid-cols-1 lg:grid-cols-2 gap-10">
            <div class="space-y-4">
                <div class="relative w-full h-96 bg-gray-100 rounded-2xl overflow-hidden mb-4 shadow-inner">
                    {#key currentPhoto}
                        <img in:scale={{ duration: 300, start: 0.95, opacity: 0 }} src={currentPhoto} alt="Selected" class="w-full h-full object-contain"/>
                    {/key}
                </div>
                {#if item.photos && item.photos.length > 0}
                    <div class="flex gap-3 justify-center">
                        {#each item.photos as photo, i (i)}
                            <button onclick={() => handleThumbnailClick(photo)} class="w-16 h-12 rounded-lg overflow-hidden border-2 transition-all duration-300 {photo === currentPhoto ? 'border-teal-500 scale-110' : 'border-transparent opacity-60'}">
                                <img src={photo} alt="Thumb {i}" class="w-full h-full object-cover" />
                            </button>
                        {/each}
                    </div>
                {/if}
            </div>

            <div class="space-y-6">
                <div class="space-y-3 p-5 bg-sky-50 rounded-2xl border-l-4 border-sky-400">

                    <!-- Amount Section - Only show for products/wishes that have amount -->
                    {#if (itemType === 'product' || itemType === 'wish') && item.amount !== undefined}
                        <div class="flex items-center justify-between bg-white p-3 rounded-xl shadow-sm mb-4 border border-sky-100">
                            <div>
                                <div class="flex items-center text-gray-800">
                                    <Package class="w-4 h-4 mr-2 text-teal-600" />
                                    <span class="font-bold text-lg">{m.available()}:</span>
                                    <span class="ml-2 text-2xl font-extrabold text-teal-600">
                                        {item.amount || 0}
                                    </span>
                                </div>
                                <div class="text-xs text-gray-500 mt-1 ml-6">
                                    {m.last_updated()}: {lastUpdated}
                                </div>
                            </div>
                            
                            {#if isOwner}
                                <button onclick={() => isAmountModalOpen = true} class="p-2 text-sky-600 hover:text-sky-800 bg-sky-50 hover:bg-sky-100 rounded-lg transition">
                                    <Edit class="w-4 h-4" />
                                </button>
                            {/if}
                        </div>
                    {/if}
                

                    <div class="flex items-center text-gray-800">
                        <span class="font-bold text-lg">{m.points_value()}:</span>
                        <span class="ml-2 text-2xl font-extrabold text-sky-700">{item.points.toFixed(0)}</span>
                    </div>

                    {#if item.measure}
                        <div class="flex items-center text-gray-600">
                            <Ruler class="w-4 h-4 mr-2" />
                            <span class="font-semibold">{m.measure()}:</span>
                            <span class="ml-2">{item.measure}</span>
                        </div>
                    {/if}

                    <div class="flex items-center text-gray-600">
                        <Tag class="w-4 h-4 mr-2" />
                        <span class="font-semibold">{m.category()}:</span>
                        <span class="ml-2 line-clamp-2">{getDescription ? getDescription(item.category) : item.category}</span>
                    </div>

                    <div class="flex items-center text-gray-600">
                        <span class="font-semibold">{m.seller()}:</span>
                        <a href={`/users/${owner.slug}`} class="flex items-center ml-2 hover:bg-sky-50 p-1 rounded-lg">
                            <img src={owner.avatar} alt="Avatar" class="w-8 h-8 rounded-full object-cover" />
                            <span class="ml-2 text-sm truncate hover:text-sky-600">{owner.username}</span>
                        </a>
                    </div>
                </div>
            </div>

            <div class="lg:col-span-2 p-5 bg-gray-50 rounded-2xl border-t border-gray-100">
                <h3 class="text-2xl font-bold text-gray-800 mb-3 border-b pb-2">
                    {m.description()}
                </h3>
                <p class="text-gray-700 leading-relaxed whitespace-pre-wrap">
                    {item.description || `No detailed description provided.`}
                </p>
            </div>
        </div>

        <div class="mt-10">
            {#if isOwner}
                <a href={transactionHref} class="w-full bg-teal-600 text-white py-3 rounded-2xl font-bold text-lg shadow-lg hover:bg-teal-700 flex items-center justify-center gap-2">
                    <Handshake class="w-5 h-5" /> {labels.action}
                </a>
            {:else}
                <div class="w-full text-center py-3 rounded-2xl font-bold text-lg bg-red-100 text-red-600">
                    {m.to_avail()}
                </div>
            {/if}
        </div>
    </div>
</div>