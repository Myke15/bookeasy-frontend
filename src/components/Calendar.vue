<template>
    <div class="space-y-6">
        <!-- Date Picker Section -->
        <div>
            <DatePicker
                v-model="selectedDate"
                inline
                :minDate="minDate"
                :maxDate="maxDate"
                @update:modelValue="handleDateChange"
                class="w-full"
            >
                <template #date="{ date }">
                    <div
                        class="flex flex-col items-center justify-center py-5 px-3 relative"
                    >
                        <!-- Date Section -->
                        <div
                            class="flex-1 flex items-center justify-center relative z-10"
                        >
                            <span
                                :class="getDateTextClass(date)"
                                class="relative z-20"
                                >{{ date.day }}</span
                            >
                        </div>
                        <!-- Slot Status Indicator -->
                        <div
                            class="flex-1 flex items-center justify-center relative z-20"
                        >
                            <div
                                v-if="
                                    !isDateDisabled(date) &&
                                    !isPastDate(date) &&
                                    !isBeyondMaxDate(date) &&
                                    getSlotAvailabilityStatus(date)
                                "
                                :class="
                                    getSlotIndicatorClass(
                                        getSlotAvailabilityStatus(date)
                                    )
                                "
                                class="w-1 h-1 rounded-full shadow-sm"
                            ></div>
                        </div>
                    </div>
                </template>
            </DatePicker>
        </div>

        <!-- Slot Information Section -->
        <div
            v-if="selectedDate && !isDateDisabled(selectedDate)"
            class="bg-gray-50 rounded-lg p-4"
        >
            <h3 class="text-sm font-semibold text-gray-700 mb-3">
                Available Slots for {{ formatDate(selectedDate) }}
            </h3>
            <div class="text-2xl font-bold text-teal-600">
                {{ getAvailableSlotsForSelectedDate() }} slots available
            </div>
        </div>

        <!-- Non-working day message (only for future non-working days) -->
        <div
            v-else-if="
                selectedDate &&
                !isWorkingDay(selectedDate) &&
                !isPastDate(selectedDate)
            "
            class="bg-red-50 border border-red-200 rounded-lg p-4"
        >
            <h3 class="text-sm font-semibold text-red-700 mb-2">
                {{ formatDate(selectedDate) }}
            </h3>
            <div class="text-sm text-red-600">
                This is a non-working day. No appointments can be booked.
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref, watch, onMounted } from "vue";
import DatePicker from "primevue/datepicker";
import { useMainStore } from "@/store";
import { bookingApi } from "@/services/api";

const props = defineProps({ modelValue: Date });
const emits = defineEmits(["update:modelValue"]);
const store = useMainStore();

const selectedDate = ref(props.modelValue || new Date());
const bookingsData = ref([]);

// Set minDate to today to disable all past dates
const minDate = ref(store.getToday());
const maxDate = ref(store.getMaxDate()); 

// Fetch bookings data on component mount
onMounted(async () => {
    try {
        const response = await bookingApi.getBookings();
        bookingsData.value = response.bookings || [];
    } catch (error) {
        console.error("Failed to fetch bookings data:", error);
        bookingsData.value = [];
    }
});

watch(
    () => props.modelValue,
    (newVal) => {
        if (newVal) {
            selectedDate.value = newVal;
        }
    }
);

function handleDateChange(date) {
    emits("update:modelValue", date);
}

function isWorkingDay(date) {
    if (!date) return false;

    const dayOfWeek = store.getDayOfWeek(date);

    // Check if this day is in the working days array
    return dayOfWeek !== null && store.workingDays.includes(dayOfWeek);
}

function isPastDate(date) {
    return store.isDateInPast(date);
}

function isBeyondMaxDate(date) {
    return store.isMaxDate(maxDate.value, date);
}

function isDateDisabled(date) {
    return !isWorkingDay(date);
}

function getDateTextClass(date) {
    if (isBeyondMaxDate(date)) {
        return "text-base text-gray-400"; // Beyond max date - muted
    } else if (isPastDate(date)) {
        return "text-base text-gray-400"; // Past dates - gray
    } else if (!isWorkingDay(date)) {
        return "text-base text-red-300"; // Non-working future dates - light red
    } else {
        return "text-base text-gray-900"; // Working future dates - normal black
    }
}

function getAvailableSlotsForSelectedDate() {
    if (!selectedDate.value) return 0;

    // Return 0 for disabled dates (past or non-working)
    if (isDateDisabled(selectedDate.value)) return 0;

    const dateISO = store.formatDateToISO(selectedDate.value);

    // Find booking data for this date
    const booking = bookingsData.value.find((b) => b.date === dateISO);
    const bookedCount = booking ? booking.count : 0;

    // Get day of week for the selected date
    const dayOfWeek = store.getDayOfWeek(selectedDate.value);

    // Use per-day totalSlots from API working hours, fallback to global totalSlots
    const totalSlots =
        store.getTotalSlotsForDay(dayOfWeek) || store.totalSlots || 0;

    const availableSlots = totalSlots - bookedCount;

    return Math.max(0, availableSlots); // Ensure non-negative
}

function getSlotAvailabilityStatus(date) {
    if (!date) return null;

    // Use date formatting
    const dateISO = store.formatDateToISO(date);

    // Find booking data for this date
    const booking = bookingsData.value.find((b) => b.date === dateISO);
    const bookedCount = booking ? booking.count : 0;

    // Get day of week for availability status
    const dayOfWeek = store.getDayOfWeek(date);

    // Use per-day totalSlots from API working hours, fallback to global totalSlots
    const totalSlots =
        store.getTotalSlotsForDay(dayOfWeek) || store.totalSlots || 0;

    if (totalSlots === 0) return null; // No slots configured for this day

    const bookedPercentage = bookedCount / totalSlots;

    if (bookedPercentage < 0.4) return "available"; // Green: booked < 40%
    if (bookedPercentage >= 0.5 && bookedPercentage < 1) return "partial"; // Yellow: booked 50-100%
    if (bookedPercentage >= 1) return "full"; // Red: all slots booked

    return "available"; // Default to available for 40-49%
}
function getSlotIndicatorClass(status) {
    switch (status) {
        case "available":
            return "bg-green-500"; // Green for fully available
        case "partial":
            return "bg-yellow-500"; // Yellow for partial availability
        case "full":
            return "bg-red-500"; // Red for fully booked
        default:
            return "bg-gray-300"; // Gray for no slots
    }
}

function formatDate(date) {
    if (!date) return "";
    return date.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
    });
}
</script>
