<template>
    <div>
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
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                </svg>
            </div>
            <h2 class="text-2xl font-bold text-gray-900">Complete Booking</h2>
        </div>
        <form class="space-y-4">
            <div v-if="props.date && props.time">
                <label class="block text-sm font-medium text-gray-700 mb-3"
                    >Selected Appointment</label
                >
                <div
                    class="bg-gradient-to-r from-teal-50 to-teal-25 border border-teal-200 rounded-xl p-4"
                >
                    <div class="grid grid-cols-2 gap-6">
                        <div class="flex items-center gap-3">
                            <div
                                class="w-8 h-8 bg-teal-100 rounded-lg flex items-center justify-center"
                            >
                                <svg
                                    class="w-4 h-4 text-teal-600"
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
                            <div>
                                <div class="text-sm text-gray-500 font-medium">
                                    Date
                                </div>
                                <div
                                    class="text-base font-semibold text-gray-900"
                                >
                                    {{ dateDisplay || "Not selected" }}
                                </div>
                            </div>
                        </div>
                        <div class="flex items-center gap-3">
                            <div
                                class="w-8 h-8 bg-teal-100 rounded-lg flex items-center justify-center"
                            >
                                <svg
                                    class="w-4 h-4 text-teal-600"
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
                                <div class="text-sm text-gray-500 font-medium">
                                    Time
                                </div>
                                <div
                                    class="text-base font-semibold text-gray-900"
                                >
                                    {{ time || "Not selected" }}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div>
                <label class="block text-sm font-medium text-gray-700 mb-2"
                    >Service Type</label
                >
                <Select
                    v-model="form.service"
                    :options="serviceOptions"
                    optionLabel="label"
                    optionValue="value"
                    placeholder="Select a service"
                    class="w-full"
                    required
                />
            </div>
            <div>
                <input
                    v-model="form.name"
                    class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
                    placeholder="Name"
                    required
                />
            </div>
            <div>
                <input
                    v-model="form.email"
                    class="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent outline-none transition-all"
                    placeholder="Email"
                    type="email"
                    required
                />
            </div>
            <div>
                <button
                    @click="confirmBooking"
                    type="button"
                    class="btn-teal w-full disabled:opacity-50 disabled:cursor-not-allowed"
                    :disabled="!canBook"
                >
                    Save Booking
                </button>
            </div>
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
                            Booking Failed
                        </h3>
                        <div class="mt-2 text-sm text-red-700">{{ error }}</div>
                    </div>
                </div>
            </div>
        </form>
    </div>
</template>

<script setup>
import { reactive, computed, ref } from "vue";
import { useMainStore } from "@/store";
import { bookingApi } from "@/services/api";
import { handleApiError } from "@/utils/errorHandler";
import Select from "primevue/select";
import Swal from "sweetalert2";

const props = defineProps({ date: null, time: null });
const emits = defineEmits(["booked"]);
const store = useMainStore();
const form = reactive({ service: "", name: "", email: "", note: "" });
const error = ref("");

const serviceOptions = [
    { label: "Hair Cut", value: "haircut" },
    { label: "Skin Care", value: "skin_care" },
    { label: "Facial", value: "facial" },
    { label: "Scrub", value: "scrub" },
];

const dateDisplay = computed(() => {
    if (!props.date) return "Not selected";
    return props.date.toLocaleDateString("en-US", {
        year: "numeric",
        month: "long",
        day: "numeric",
    });
});

const canBook = computed(
    () => props.date && props.time && form.service && form.name && form.email
);

async function confirmBooking() {
    const result = await Swal.fire({
        title: "Confirm Booking",
        text: "Are you sure you want to book this appointment?",
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "Yes, book it!",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#0d9488",
        cancelButtonColor: "#6b7280",
    });

    if (result.isConfirmed) {
        await submit();
    }
}

function reloadPage() {
    window.location.reload();
}

async function submit() {
    if (!canBook.value) return;

    error.value = "";

    const bookingData = {
        name: form.name,
        email: form.email,
        service: form.service,
        date: store.formatDateToISO(props.date),
        start_at: props.time,
    };

    try {
        await bookingApi.createBooking(bookingData);
        // Reset form
        form.service = "";
        form.name = "";
        form.email = "";
        form.note = "";
        // Emit success to reset calendar and slots
        emits("booked");
        // Show success alert
        await Swal.fire({
            title: "Booking Confirmed!",
            text: "Your appointment has been successfully booked.",
            icon: "success",
            timer: 3000,
            showConfirmButton: false,
        }).then(() => {
            // Reload page after alert closes
            reloadPage();
        });
    } catch (err) {
        const errorMessages = handleApiError(err);
        error.value = errorMessages.join(" ");
        console.error("Booking failed:", err);
    }
}
</script>
