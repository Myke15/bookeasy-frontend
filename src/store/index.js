import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

function timeToMinutes(t){ const [hh,mm]=t.split(':').map(Number); return hh*60+mm }
function minutesToTime(m){ const hh=String(Math.floor(m/60)).padStart(2,'0'); const mm=String(m%60).padStart(2,'0'); return `${hh}:${mm}` }


export const useMainStore = defineStore('main', () => {
  const rules = ref(JSON.parse(localStorage.getItem('rules')||'[]'))
  const bookings = ref(JSON.parse(localStorage.getItem('bookings')||'[]'))
  const workingDays = ref(JSON.parse(localStorage.getItem('workingDays')||'[1,2,3,4,5]')) // Default Mon-Fri
  const totalSlots = ref(JSON.parse(localStorage.getItem('totalSlots')||'8'))
  const duration = ref(JSON.parse(localStorage.getItem('duration')||'60')) // Default 60 minutes
  const workingHours = ref(JSON.parse(localStorage.getItem('workingHours')||'[]')) // Per-day working hours from API


  // Add default rules if none exist
  if (rules.value.length === 0) {
    rules.value = [
      { weekday: 1, from: '09:00', to: '17:00', slotMins: 60 }, // Monday
      { weekday: 2, from: '09:00', to: '17:00', slotMins: 60 }, // Tuesday
      { weekday: 3, from: '09:00', to: '17:00', slotMins: 60 }, // Wednesday
      { weekday: 4, from: '09:00', to: '17:00', slotMins: 60 }, // Thursday
      { weekday: 5, from: '09:00', to: '17:00', slotMins: 60 }, // Friday
    ]
  }

  // persist
  window.addEventListener('beforeunload', ()=>{
    localStorage.setItem('rules', JSON.stringify(rules.value))
    localStorage.setItem('bookings', JSON.stringify(bookings.value))
    localStorage.setItem('workingDays', JSON.stringify(workingDays.value))
    
    localStorage.setItem('duration', JSON.stringify(duration.value))
    localStorage.setItem('workingHours', JSON.stringify(workingHours.value))
  })

  function saveToStorage(){
    localStorage.setItem('rules', JSON.stringify(rules.value))
    localStorage.setItem('bookings', JSON.stringify(bookings.value))
    localStorage.setItem('workingDays', JSON.stringify(workingDays.value))

    localStorage.setItem('duration', JSON.stringify(duration.value))
    localStorage.setItem('workingHours', JSON.stringify(workingHours.value))
  }

  function isSlotTaken(dateISO, time){
    return bookings.value.some(b=> b.date===dateISO && b.time===time)
  }

  function generateSlotsForDate(date){
    if(!date) return []
    const wd = new Date(date).getDay()
    
    // First try to use API working hours data
    const dayHours = getWorkingHoursForDay(wd)
    if (dayHours) {
      const start = timeToMinutes(dayHours.start_time)
      const end = timeToMinutes(dayHours.end_time)
      const slotDuration = dayHours.duration
      
      const slotSet = new Set()
      for(let m = start; m + slotDuration <= end; m += slotDuration) {
        slotSet.add(minutesToTime(m))
      }
      const result = Array.from(slotSet).sort()
      return result
    }
    
    // Fallback to legacy rules-based generation
    const rulesForDay = rules.value.filter(r=> r.weekday===wd)
    if(rulesForDay.length===0) return []
    const slotSet = new Set()
    rulesForDay.forEach(r=>{
      const start = timeToMinutes(r.from)
      const end = timeToMinutes(r.to)
      // Use dynamic duration from store, fallback to rule's slotMins if duration not set
      const slotDuration = duration.value && duration.value > 0 ? duration.value : r.slotMins
      for(let m=start; m + slotDuration <= end; m+= slotDuration) slotSet.add(minutesToTime(m))
    })
    return Array.from(slotSet).sort()
  }

  function addBooking(b){
    bookings.value.push(b)
    saveToStorage()
  }

  function removeBooking(id){
    const idx = bookings.value.findIndex(x=>x.id===id)
    if(idx!==-1) bookings.value.splice(idx,1)
    saveToStorage()
  }

  function setRules(newRules){ rules.value = newRules; saveToStorage() }

  function setWorkingDays(days){ workingDays.value = days; saveToStorage() }


  function setWorkingHours(hours){ 
    workingHours.value = hours; 
    saveToStorage() 
  }

  function getWorkingHoursForDay(dayOfWeek){
    const result = workingHours.value.find(wh => wh.day === dayOfWeek)
    return result
  }

  function getTotalSlotsForDay(dayOfWeek){
    const dayHours = getWorkingHoursForDay(dayOfWeek)
    return dayHours ? dayHours.total_slots : 0
  }

  function getDurationForDay(dayOfWeek){
    const dayHours = getWorkingHoursForDay(dayOfWeek)
    return dayHours ? dayHours.duration : 30 // fallback to 30 minutes
  }

  // Updated formatDateToISO to format date as-is
  function formatDateToISO(date) {
    if (!date) return null
    
    // If it's a JavaScript Date object
    if (date instanceof Date) {
      const year = date.getFullYear()
      const month = date.getMonth() + 1
      const day = date.getDate()
      return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    }
    
    // If it's a PrimeVue date object {year, month, day}
    if (typeof date === 'object' && 'year' in date && 'month' in date && 'day' in date) {
      return `${date.year}-${String(date.month + 1).padStart(2, '0')}-${String(date.day).padStart(2, '0')}`
    }
    
    return null
  }

  // Helper function to get day of week from a date
  function getDayOfWeek(date) {
    if (!date) return null
    
    if (date instanceof Date) {
      return date.getDay()
    } else if (typeof date === 'object' && 'year' in date && 'month' in date && 'day' in date) {
      const jsDate = new Date(date.year, date.month, date.day)
      return jsDate.getDay()
    }
    
    return null
  }

  // Helper function to check if date is in the past
  function isDateInPast(date) {
    if (!date) return false
    
    let jsDate
    if (date instanceof Date) {
      jsDate = new Date(date)
    } else if (typeof date === 'object' && 'year' in date && 'month' in date && 'day' in date) {
      jsDate = new Date(date.year, date.month, date.day)
    } else {
      return false
    }
    
    // Compare with today's date
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    jsDate.setHours(0, 0, 0, 0)
    
    return jsDate < today
  }

  function isMaxDate(maxDate, date){
    if (!date || !maxDate) return false
    
    let jsDate
    if (date instanceof Date) {
        jsDate = new Date(date)
    } else if (typeof date === 'object' && 'year' in date && 'month' in date && 'day' in date) {
        jsDate = new Date(date.year, date.month, date.day)
    } else {
        return false
    }
    
    return jsDate > maxDate
  }


  // Helper function to get today's date
  function getToday() {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return today
  }

  function getMaxDate() {
    const maxDate = new Date()
    //get date of next month
    maxDate.setMonth(maxDate.getMonth() + 1)
    return maxDate
  }

  return { rules, bookings, workingDays, totalSlots, duration, workingHours, generateSlotsForDate, isSlotTaken, addBooking, removeBooking, setRules, setWorkingDays, setWorkingHours, getWorkingHoursForDay, getTotalSlotsForDay, getDurationForDay, formatDateToISO, getDayOfWeek, isDateInPast, isMaxDate, getToday, getMaxDate }
})