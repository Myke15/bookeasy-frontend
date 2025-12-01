<template>
    <div class="container mx-auto px-4 py-8 max-w-4xl">
        <div class="mb-6">
            <router-link
                to="/"
                class="text-teal-600 hover:text-teal-700 font-medium flex items-center gap-2"
            >
                <span>←</span> Back to Booking
            </router-link>
        </div>
        <div class="flex items-center gap-4 mb-8">
            <div
                class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center text-3xl"
            >
                ⚙️
            </div>
            <div>
                <h2 class="text-3xl font-bold text-gray-900">Admin Panel</h2>
                <div class="text-gray-500">
                    Manage your working hours and availability
                </div>
            </div>
        </div>

        <RulesManager
            :workingHours="workingHours"
            :loading="isLoading"
            :error="error"
        />

        <!-- Error Message -->
        <div
            v-if="error"
            class="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg"
        >
            <div class="flex">
                <div class="flex-shrink-0">
                    <svg
                        class="h-5 w-5 text-red-400"
                        viewBox="0 0 20 20"
                        fill="currentColor"
                    >
                        <path
                            fill-rule="evenodd"
                            d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                            clip-rule="evenodd"
                        />
                    </svg>
                </div>
                <div class="ml-3">
                    <h3 class="text-sm font-medium text-red-800">
                        Error loading working hours
                    </h3>
                    <div class="mt-2 text-sm text-red-700">{{ error }}</div>
                </div>
            </div>
        </div>

        <div class="mt-3 quick-tips">
            <h6 class="text-base font-semibold text-gray-900 mb-1">
                Quick Tips
            </h6>
            <ul class="space-y-1 text-sm text-gray-600">
                <li>
                    Time slots are automatically generated according to slot
                    duration.
                </li>
                <li>Default slot duration is 60 minutes (1 hour).</li>
                <li>Changes take effect immediately for new bookings.</li>
                <li>Select working days to show available time slots.</li>
            </ul>
        </div>
    </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useMainStore } from "@/store";
import RulesManager from "@/components/RulesManager.vue";
import { workingHoursApi } from "@/services/api";
import { handleApiError } from "@/utils/errorHandler";

const workingHours = ref([]);
const isLoading = ref(false);
const error = ref(null);
const store = useMainStore();

const fetchWorkingHours = async () => {
    try {
        isLoading.value = true;
        error.value = null;
        const response = await workingHoursApi.getWorkingHours();

        if (response.result && response.working_hours) {
            workingHours.value = response.working_hours;
            //update store for working hours
            store.setWorkingHours(response.working_hours);
            store.setWorkingDays(response.working_hours.map((wh) => wh.day));
        } else {
            throw new Error("Invalid API response");
        }
    } catch (err) {
        const errorMessages = handleApiError(err);
        error.value = errorMessages.join(" ");
        console.error("Error fetching working hours:", err);
    } finally {
        isLoading.value = false;
    }
};

onMounted(() => {
    fetchWorkingHours();
});
</script>
