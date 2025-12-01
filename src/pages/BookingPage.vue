<template>
    <div
        class="min-h-screen bg-gradient-to-br from-gray-50 via-teal-50/30 to-gray-50"
    >
        <div class="container mx-auto px-4 sm:px-6 lg:px-8 py-8 max-w-7xl">
            <!-- Hero Section -->
            <div class="text-center mb-12">
                <h5
                    class="text-3xl font-bold text-gray-900 mb-2 tracking-tight"
                >
                    Schedule Your Appointment
                </h5>
                <p class="text-gray-600 text-lg max-w-2xl mx-auto">
                    Choose your preferred date and time, then complete your
                    booking in seconds
                </p>
            </div>

            <!-- Main Content -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <!-- Calendar & Time Slots Section -->
                <div class="space-y-6">
                    <!-- Calendar Card -->
                    <div
                        class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 transition-all hover:shadow-2xl"
                    >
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
                                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                                    />
                                </svg>
                            </div>
                            <h2 class="text-2xl font-bold text-gray-900">
                                Select Date
                            </h2>
                        </div>
                        <Calendar v-model="selectedDate" />
                    </div>

                    <!-- Time Slots Card -->
                    <div
                        class="bg-white rounded-2xl shadow-xl border border-gray-100 transition-all hover:shadow-2xl"
                    >
                        <TimeSlots :date="selectedDate" @select="slotPicked" />
                    </div>
                </div>

                <!-- Booking Form Section -->
                <div>
                    <div
                        class="bg-white rounded-2xl shadow-xl border border-gray-100 p-8 sticky top-8 transition-all hover:shadow-2xl"
                    >
                        <BookingForm
                            :date="selectedDate"
                            :time="selectedTime"
                            @booked="onBooked"
                        />
                    </div>
                </div>
            </div>
        </div>
    </div>
</template>

<script setup>
import { ref } from "vue";
import Calendar from "@/components/Calendar.vue";
import TimeSlots from "@/components/TimeSlots.vue";
import BookingForm from "@/components/BookingForm.vue";

const selectedDate = ref(null);
const selectedTime = ref(null);

function slotPicked(t) {
    selectedTime.value = t;
}

function onBooked() {
    selectedDate.value = null;
    selectedTime.value = null;
}
</script>
