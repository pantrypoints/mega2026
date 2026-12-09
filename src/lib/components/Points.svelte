<script lang="ts">
    interface Props {
        /** Main valuation headline. Default: "1 point = 50 pesos" */
        headline?: string;
        /** Optional secondary line, e.g. "1 kilo rice = 50 pesos". Hidden if empty. */
        subtext?: string;
        /** Text alignment: 'center' (default) or 'left' */
        align?: 'center' | 'left';
        /** Extra classes to merge onto the wrapper */
        class?: string;
    }

    let {
        headline = '1 point = 50 pesos',
        subtext = '',
        align = 'center',
        class: className = ''
    }: Props = $props();

    let alignment = $derived(align === 'left' ? 'text-left' : 'text-center');
</script>

<div class="{alignment} {className}">
    <h2 class="text-xl sm:text-3xl font-extrabold text-gray-900">
        {headline}
    </h2>
    {#if subtext}
        <p class="pt-4 text-sm sm:text-base text-gray-500 font-medium">
            {subtext}
        </p>
    {/if}
</div>