<template>
    <div class="card-round p-6 bg-white mt-5">
        <h5 class="text-xl font-bold text-gray-900 mb-6">
            Working Hours Configuration
        </h5>

        <!-- Loading State -->
        <div v-if="loading" class="flex items-center justify-center py-8">
            <div
                class="animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"
            ></div>
            <span class="ml-3 text-gray-600">Loading working hours...</span>
        </div>

        <!-- Form Content -->
        <div v-else class="space-y-6">
            <!-- Success Message -->
            <div
                v-if="successMessage"
                class="bg-green-50 border border-green-200 rounded-lg p-4"
            >
                <div class="flex">
                    <div class="flex-shrink-0">
                        <svg
                            class="h-5 w-5 text-green-400"
                            viewBox="0 0 20 20"
                            fill="currentColor"
                        >
                            <path
                                fill-rule="evenodd"
                                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                clip-rule="evenodd"
                            />
                        </svg>
                    </div>
                    <div class="ml-3">
                        <p class="text-sm font-medium text-green-800">
                            {{ successMessage }}
                        </p>
                    </div>
                </div>
            </div>

            <!-- Validation Errors -->
            <div
                v-if="validationErrors.length > 0"
                class="bg-red-50 border border-red-200 rounded-lg p-4"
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
                            Please fix the following errors:
                        </h3>
                        <ul
                            class="mt-2 text-sm text-red-700 list-disc list-inside"
                        >
                            <li v-for="error in validationErrors" :key="error">
                                {{ error }}
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2"
                        >Start Time</label
                    >
                    <DatePicker
                        v-model="start"
                        timeOnly
                        hourFormat="24"
                        class="w-full"
                    />
                </div>
                <div>
                    <label class="block text-sm font-medium text-gray-700 mb-2"
                        >End Time</label
                    >
                    <DatePicker
                        v-model="end"
                        timeOnly
                        hourFormat="24"
                        class="w-full"
                    />
                </div>
            </div>

            <!-- <div>
        <label class="block text-sm font-medium text-gray-700 mb-2">Slot Duration (minutes)</label>
        <input v-model.number="slotMins" type="number" class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all" min="5" />
      </div> -->

            <div>
                <label class="block text-sm font-medium text-gray-700 mb-3"
                    >Working Days</label
                >
                <div class="flex flex-wrap gap-4">
                    <div
                        v-for="(d, i) in weekdays"
                        :key="i"
                        class="flex items-center"
                    >
                        <input
                            class="w-4 h-4 text-teal-600 border-gray-300 rounded focus:ring-teal-500"
                            type="checkbox"
                            :id="'wd' + i"
                            v-model="selectedDays"
                            :value="i"
                        />
                        <label
                            class="ml-2 text-sm text-gray-700 cursor-pointer"
                            :for="'wd' + i"
                            >{{ d }}</label
                        >
                    </div>
                </div>
            </div>

            <div class="flex justify-center">
                <button
                    class="btn-teal"
                    @click="save"
                    :disabled="validationErrors.length > 0 || isSubmitting"
                    :class="{
                        'opacity-50 cursor-not-allowed':
                            validationErrors.length > 0 || isSubmitting,
                    }"
                >
                    <span v-if="isSubmitting" class="inline-flex items-center">
                        <svg
                            class="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                            xmlns="http://www.w3.org/2000/svg"
                            fill="none"
                            viewBox="0 0 24 24"
                        >
                            <circle
                                class="opacity-25"
                                cx="12"
                                cy="12"
                                r="10"
                                stroke="currentColor"
                                stroke-width="4"
                            ></circle>
                            <path
                                class="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                            ></path>
                        </svg>
                        Saving...
                    </span>
                    <span v-else>Save Settings</span>
                </button>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, watch } from "vue";
import { useMainStore } from "@/store";
import DatePicker from "primevue/datepicker";
import { workingHoursApi } from "@/services/api";
import { handleApiError } from "@/utils/errorHandler";

const props = defineProps({
    workingHours: {
        type: Array,
        default: () => [],
    },
    loading: {
        type: Boolean,
        default: false,
    },
    error: {
        type: String,
        default: null,
    },
});

const store = useMainStore();
const weekdays = [
    "Sunday",
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
];

const start = ref(new Date());
const end = ref(new Date());
const slotMins = ref(60);
const selectedDays = ref([...store.workingDays]); // Initialize from store

// Validation states
const validationErrors = ref([]);
const isSubmitting = ref(false);
const successMessage = ref("");
const isInitialized = ref(false);

// Initialize with default times if no API data
start.value.setHours(9, 0, 0, 0);
end.value.setHours(17, 0, 0, 0);
isInitialized.value = true;

// Watch for changes in workingHours prop
watch(
    () => props.workingHours,
    (newWorkingHours) => {
        if (newWorkingHours && newWorkingHours.length > 0) {
            updateFormFromApiData(newWorkingHours);
        }
    },
    { immediate: true }
);

// Watch for time changes to validate (only after initialization)
watch([start, end], () => {
    if (isInitialized.value) {
        validateTimes();
    }
});

// Watch for day selection changes (only after initialization)
watch(selectedDays, () => {
    if (isInitialized.value) {
        validateDays();
    }
});

function validateTimes() {
    const errors = [];

    // Clear success message when validation runs
    successMessage.value = "";

    if (start.value && end.value) {
        const startMinutes =
            start.value.getHours() * 60 + start.value.getMinutes();
        const endMinutes = end.value.getHours() * 60 + end.value.getMinutes();

        // Check if end time is after start time
        if (endMinutes <= startMinutes) {
            errors.push("End time must be after start time");
        }

        // Check minimum 60 minutes gap
        const timeDiff = endMinutes - startMinutes;
        if (timeDiff < 60) {
            errors.push(
                "Minimum working hours gap must be 60 minutes (1 hour)"
            );
        }
    }

    // Update validation errors
    validationErrors.value = validationErrors.value
        .filter((error) => !error.includes("time") && !error.includes("hour"))
        .concat(errors);

    return errors.length === 0;
}

function validateDays() {
    const errors = [];

    // Clear success message when validation runs
    successMessage.value = "";

    if (selectedDays.value.length === 0) {
        errors.push("At least one working day must be selected");
    }

    // Update validation errors
    validationErrors.value = validationErrors.value
        .filter((error) => !error.includes("day") && !error.includes("working"))
        .concat(errors);

    return errors.length === 0;
}

function validateForm() {
    const timeValid = validateTimes();
    const daysValid = validateDays();
    return timeValid && daysValid;
}

function updateFormFromApiData(workingHours) {
    if (!workingHours || workingHours.length === 0) return;

    // Use the first working hour entry for time settings
    const firstEntry = workingHours[0];
    const [startHour, startMin] = firstEntry.start_time.split(":").map(Number);
    const [endHour, endMin] = firstEntry.end_time.split(":").map(Number);

    start.value.setHours(startHour, startMin, 0, 0);
    end.value.setHours(endHour, endMin, 0, 0);
    slotMins.value = firstEntry.duration;

    // Set selected days based on API response
    selectedDays.value = workingHours.map((hour) => hour.day);
}

async function save() {
    // Clear any previous messages
    successMessage.value = "";
    validationErrors.value = [];

    // Validate form before submitting
    if (!validateForm()) {
        return;
    }

    try {
        isSubmitting.value = true;

        const startTime = start.value.toTimeString().slice(0, 5); // HH:MM format
        const endTime = end.value.toTimeString().slice(0, 5); // HH:MM format

        // Prepare form data as specified in the API requirements
        const formData = new FormData();

        // Add selected days
        selectedDays.value.forEach((day) => {
            formData.append("days[]", day.toString());
        });

        // Add time data
        formData.append("start_time", startTime);
        formData.append("end_time", endTime);

        // Call the API
        const response = await workingHoursApi.updateWorkingHours(formData);

        if (response.result) {
            // Clear any previous errors on success
            validationErrors.value = [];
            successMessage.value = "Working hours saved successfully!";

            const workingHoursResponse =
                await workingHoursApi.getWorkingHours();
            if (
                workingHoursResponse.result &&
                workingHoursResponse.working_hours
            ) {
                //update store for working hours
                store.setWorkingHours(workingHoursResponse.working_hours);
                store.setWorkingDays(
                    workingHoursResponse.working_hours.map((wh) => wh.day)
                );
            }

            // Clear success message after 5 seconds
            setTimeout(() => {
                successMessage.value = "";
            }, 5000);
        } else {
            throw new Error(response.message || "Failed to save working hours");
        }
    } catch (error) {
        console.error("Error saving working hours:", error);

        // Use centralized error handler
        validationErrors.value = handleApiError(error);
    } finally {
        isSubmitting.value = false;
    }
}
</script>
