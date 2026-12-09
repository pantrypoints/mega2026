<script lang="ts">
  import { Star, Tag }from '@lucide/svelte';
  import { m } from '$lib/paraglide/messages.js';

  let {
    item,
    href,
    badgeClass = 'bg-teal-50 text-teal-600'
  }: {
    item: any;
    href: string;
    badgeClass?: string;
  } = $props();
</script>

<a {href}>
  <div class="bg-white rounded-2xl shadow-xl overflow-hidden transform transition duration-300 hover:shadow-2xl hover:-translate-y-1 border border-gray-100">
    <div class="h-48 overflow-hidden bg-gray-100">
      <img
        src={item.photo1 || 'https://placehold.co/800x600/f0f9ff/0e7490?text=No+Image'}
        alt={item.name}
        class="w-full h-full object-cover"
      />
    </div>
    <div class="p-6 space-y-3">
      <h3 class="text-xl font-bold text-gray-900 truncate">{item.name}</h3>
      <p class="text-sm text-gray-500 line-clamp-2">{item.headline || 'No description'}</p>
      <div class="flex justify-between items-center pt-2 border-t border-gray-100">
        <div class="flex items-center text-lg font-extrabold text-orange-600">
          <Star class="w-4 h-4 mr-1 fill-orange-500 text-orange-500" />
          {(item.points ?? 0).toFixed(0)} {m.points()}
        </div>
        <!-- <span class="flex items-center text-xs px-2 py-1 rounded-full font-medium {badgeClass}">
          <Tag class="w-3 h-3 mr-1" />
          {item.category}
        </span> -->
      </div>
    </div>
  </div>
</a>