<script lang="ts">
  import * as m from '$lib/paraglide/messages';
  import { Users, Package, Zap, TrendingUp, ShoppingBag, Briefcase, Heart, MessageSquare, ArrowRightLeft, HandHeart }from '@lucide/svelte';
  
  let activeTab = $state('users');
  
  let { data } = $props();
  let { userStats, itemStats, pointStats } = $derived(data);
  
  // // Helper function to generate SVG path from trend data
  // function getPath(trend: number[]) {
  //   if (!trend || trend.length === 0) return '';
  //   const max = Math.max(...trend);
  //   const min = Math.min(...trend);
  //   const range = max - min || 1;
  //   const step = 160 / (trend.length - 1);
    
  //   return trend.map((value, i) => {
  //     const x = i * step;
  //     const y = 40 - ((value - min) / range) * 30;
  //     return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
  //   }).join(' ');
  // }

  let points = $derived.by(() => {
        const w = 300, h = 80, pad = 4;
        const max = Math.max(...userStats.trend, 1);
        const stepX = (w - pad * 2) / Math.max(userStats.trend.length - 1, 1);
        return userStats.trend
            .map((v, i) => {
                const x = pad + i * stepX;
                const y = h - pad - (v / max) * (h - pad * 2);
                return `${x},${y}`;
            })
            .join(' ');
    });

    let maxTrend = $derived(Math.max(...userStats.trend, 1));
</script>







<div class="min-h-screen bg-gradient-to-br from-sky-50 to-teal-50 p-4 sm:p-8">
  <div class="mx-auto max-w-6xl">
    
    <div class="mb-10 text-center">
      <h1 class="text-3xl font-black text-gray-900 tracking-tighter">
        {m.server_dashboard()}
      </h1>
      <p class="text-sm font-bold text-gray-500 opacity-70">
        {m.updated_realtime()}
      </p>
    </div>

    <div class="overflow-hidden rounded-3xl border-t-4 border-sky-500 bg-white shadow-2xl">
      <!-- Tabs -->
      <div class="flex border-b border-gray-100 bg-gray-50/50">
        {#each [
          { id: 'users', label: m.users(), icon: Users },
          { id: 'items', label: m.items(), icon: Package },
          { id: 'points', label: m.points(), icon: Zap }
        ] as tab}
          <button 
            onclick={() => activeTab = tab.id}
            class="flex-1 px-6 py-5 text-center font-bold transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-xs
            {activeTab === tab.id 
              ? 'bg-white text-sky-600 border-b-4 border-sky-600' 
              : 'text-gray-400 hover:bg-gray-100'}"
          >
            <tab.icon class="w-4 h-4" />
            {tab.label}
          </button>
        {/each}
      </div>

      <div class="p-6 lg:p-10">
        <!-- Users Tab -->
        {#if activeTab === 'users'}
          <section class="space-y-4">
    <h2 class="text-lg font-bold">Users</h2>

    <div class="flex gap-6">
        <div>
            <p class="text-xs uppercase text-gray-500">Total users</p>
            <p class="text-2xl font-bold">{userStats.total}</p>
        </div>
        <div>
            <p class="text-xs uppercase text-gray-500">New this month</p>
            <p class="text-2xl font-bold">{userStats.trend.at(-1) ?? 0}</p>
        </div>
    </div>

    <!-- Trend line: new users per month -->
    <div>
        <p class="text-xs uppercase text-gray-500 mb-1">New users (last 6 months)</p>
        <svg viewBox="0 0 300 80" class="w-full h-24">
            <polyline
                points={points}
                fill="none"
                stroke="#0d9488"
                stroke-width="2"
                stroke-linejoin="round"
                stroke-linecap="round"
            />
            {#each userStats.trend as v, i}
                {@const x = 4 + i * ((300 - 8) / Math.max(userStats.trend.length - 1, 1))}
                {@const y = 80 - 4 - (v / maxTrend) * (80 - 8)}
                <circle cx={x} cy={y} r="3" fill="#0d9488" />
            {/each}
        </svg>
        <div class="flex justify-between text-[10px] text-gray-400 mt-1">
            {#each userStats.labels as label}
                <span>{label.slice(5)}</span>
            {/each}
        </div>
    </div>
</section>

        <!-- Items Tab -->
        {:else if activeTab === 'items'}
          <div class="mb-10 flex items-end gap-4">
            <div class="h-16 w-2 bg-sky-500 rounded-full"></div>
            <div>
              <p class="text-gray-400 font-bold text-xs uppercase">
                {m.total_items()}
              </p>
              <h2 class="text-5xl font-black text-gray-900 leading-none">
                {Object.values(data.itemStats.counts).reduce((a, b) => a + b, 0)}
              </h2>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <!-- Products -->
            <div class="bg-orange-50 rounded-2xl p-6 border border-orange-100 group">
              <ShoppingBag class="text-orange-500 w-8 h-8 mb-4 group-hover:scale-110 transition" />
              <p class="text-xs font-bold text-orange-600 uppercase mb-1">{m.products()}</p>
              <p class="text-3xl font-black text-gray-900">{data.itemStats.counts.products}</p>
              <div class="mt-4 flex flex-wrap gap-1">
                {#each data.itemStats.topProducts as cat}
                  <span class="text-[9px] bg-white/60 px-2 py-0.5 rounded-full font-bold text-orange-800">#{cat.category}</span>
                {/each}
              </div>
            </div>

            <!-- Services -->
            <div class="bg-purple-50 rounded-2xl p-6 border border-purple-100 group">
              <Briefcase class="text-purple-500 w-8 h-8 mb-4 group-hover:scale-110 transition" />
              <p class="text-xs font-bold text-purple-600 uppercase mb-1">{m.services()}</p>
              <p class="text-3xl font-black text-gray-900">{data.itemStats.counts.services}</p>
              <div class="mt-4 flex flex-wrap gap-1">
                {#each data.itemStats.topServices as cat}
                  <span class="text-[9px] bg-white/60 px-2 py-0.5 rounded-full font-bold text-purple-800">#{cat.category}</span>
                {/each}
              </div>
            </div>

            <!-- Wishes -->
            <div class="bg-pink-50 rounded-2xl p-6 border border-pink-100">
              <Heart class="text-pink-500 w-8 h-8 mb-4" />
              <p class="text-xs font-bold text-pink-600 uppercase mb-1">{m.wishes()}</p>
              <p class="text-3xl font-black text-gray-900">{data.itemStats.counts.wishes}</p>
            </div>

            <!-- Requests -->
            <div class="bg-blue-50 rounded-2xl p-6 border border-blue-100">
              <MessageSquare class="text-blue-500 w-8 h-8 mb-4" />
              <p class="text-xs font-bold text-blue-600 uppercase mb-1">{m.requests()}</p>
              <p class="text-3xl font-black text-gray-900">{data.itemStats.counts.requests}</p>
            </div>
          </div>

        <!-- Points Tab -->
        {:else if activeTab === 'points'}
          <div class="grid gap-6">
            <div class="bg-emerald-600 rounded-3xl p-8 text-white flex justify-between items-center shadow-lg shadow-emerald-100">
              <div>
                <p class="opacity-70 text-xs font-bold uppercase tracking-widest mb-1">
                  {m.circulating_wealth()}
                </p>
                <h2 class="text-6xl font-black tracking-tighter">{data.pointStats.total.toLocaleString()}</h2>
              </div>
              <Zap class="w-16 h-16 opacity-30" />
            </div>

            <div class="grid md:grid-cols-3 gap-4">
              {#each data.pointStats.breakdown as type}
                <div class="bg-white border border-gray-100 rounded-2xl p-6 flex items-center justify-between">
                  <div class="flex items-center gap-4">
                    <div class="p-3 bg-gray-50 rounded-xl">
                      {#if type.kind === 'debt'}
                        <ArrowRightLeft class="text-red-500 w-5 h-5" />
                      {:else if type.kind === 'credit'}
                        <HandHeart class="text-emerald-500 w-5 h-5" />
                      {/if}
                    </div>
                    <div>
                      <p class="text-[10px] font-black text-gray-400 uppercase">
                        {type.kind === 'debt' ? m.exchange() : m.donation()}
                      </p>
                      <p class="text-2xl font-black text-gray-900">{type.txCount}</p>
                    </div>
                  </div>
                  <div class="text-right">
                    <p class="text-xs font-bold text-gray-400">{m.total_volume()}</p>
                    <p class="font-bold text-sky-600">{type.total.toLocaleString()} {m.pts()}</p>
                  </div>
                </div>
              {/each}
            </div>
          </div>
        {/if}
      </div>
    </div>
  </div>
</div>

