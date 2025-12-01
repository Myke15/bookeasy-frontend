<template>
    <div class="p-8">
        <div class="flex items-center gap-3 mb-6">
            <div
                class="w-10 h-10 bg-teal-100 rounded-xl flex items-center justify-center"
            >
                <svg
                    class="w-5 h-5 text-teal-600"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                >
                    <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                </svg>
            </div>
            <div>
                <h2 class="text-2xl font-bold text-gray-900">
                    Available Slots
                </h2>
                <p
                    v-if="date && isWorkingDay"
                    class="text-sm text-gray-500 mt-1"
                >
                    Each slot is {{ currentDuration }} minutes long
                </p>
            </div>
        </div>

        <!-- Loading State -->
        <div v-if="isLoading" class="text-center py-12">
            <div
                class="animate-spin w-8 h-8 border-4 border-teal-200 border-t-teal-600 rounded-full mx-auto mb-4"
            ></div>
            <p class="text-gray-500">Loading available slots...</p>
        </div>

        <!-- Empty State - No Date Selected -->
        <div v-else-if="!date" class="text-center py-12">
            <svg
                class="w-16 h-16 text-gray-300 mx-auto mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
            >
                <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
            </svg>
            <p class="text-gray-500 text-lg mb-2">
                Select a date to see available slots
            </p>
            <p class="text-sm text-gray-400">
                Choose your preferred date from the calendar above
            </p>
        </div>

        <!-- Time Slots Grid -->
        <div v-else-if="slots.length > 0" class="space-y-4">
            <div class="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-6">
                <button
                    v-for="t in slots"
                    :key="t"
                    class="slot-btn transition-all duration-200"
                    :class="{
                        selected: t === selected,
                        taken: slotsData.not_available.includes(t),
                    }"
                    @click="onClick(t)"
                    :disabled="slotsData.not_available.includes(t)"
                >
                    {{ t }}
                </button>
            </div>
        </div>

        <!-- No Slots Available -->
        <div v-else class="text-center py-12">
            <svg
                class="w-16 h-16 text-orange-300 mx-auto mb-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
            >
                <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
            </svg>
            <p class="text-gray-500 text-lg mb-2">No time slots available</p>
            <p class="text-sm text-gray-400">Try selecting a different date</p>
        </div>
    </div>
</template>

<script setup>
import { computed, ref, watch } from "vue";
import { useMainStore } from "@/store";
import { bookingApi } from "@/services/api";

const props = defineProps({ date: null });
const emits = defineEmits(["select"]);
const store = useMainStore();
const selected = ref(null);
const isLoading = ref(false);
const slotsData = ref({ available: [], not_available: [] });

const dateISO = computed(() => store.formatDateToISO(props.date));

const currentDuration = computed(() => {
    if (!props.date) return store.duration;
    const dayOfWeek = store.getDayOfWeek(props.date);
    return store.getDurationForDay(dayOfWeek) || store.duration;
});

const isWorkingDay = computed(() => {
    if (!props.date) return false;
    const dayOfWeek = store.getDayOfWeek(props.date);
    return store.workingDays.includes(dayOfWeek);
});

const slots = computed(() => {
    if (!props.date) return [];

    // Check if the selected date is a working day
    const dayOfWeek = store.getDayOfWeek(props.date);
    if (!store.workingDays.includes(dayOfWeek)) return [];

    return slotsData.value.available || [];
});

watch(
    () => props.date,
    async (newDate) => {
        selected.value = null;
        if (!newDate) {
            slotsData.value = { available: [], not_available: [] };
            return;
        }

        isLoading.value = true;
        try {
            const dateStr = store.formatDateToISO(newDate);
            const response = await bookingApi.getSlotsForDate(dateStr);
            slotsData.value = response.slots || {
                available: [],
                not_available: [],
            };
        } catch (error) {
            console.error("Failed to fetch slots for date:", error);
            slotsData.value = { available: [], not_available: [] };
        } finally {
            isLoading.value = false;
        }
    }
);

function onClick(t) {
    selected.value = t;
    emits("select", t);
}
</script>
