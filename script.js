const input = document.querySelector(".city");
const output = document.querySelector(".output");
const searchBtn = document.querySelector(".search");
let city;
let isLoading = false;

async function convertToLatLong(city){
    try{
        output.innerHTML = "Loading...";
        const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=10&language=en&format=json`);

        if(!response.ok){
            throw new Error(`HTTP error! Status: ${response.status}`);
        }

        const data = await response.json();

        console.log(data);

        if(!data.results || data.results.length === 0){
            output.innerHTML = "City not found. Please try again.";
            throw new Error("City not found. Please try again.");
            return;
        }

        const latitude = data.results[0].latitude;
        const longitude = data.results[0].longitude;
        const cityName = data.results[0].name;

        return { cityName, latitude, longitude }; 

    }catch(error){
        console.error("Error: ",error)
    }

}

async function getWeather(latitude, longitude) {

    try {
    const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&hourly=temperature_2m,rain,is_day`);

    
    if(!response.ok){
        throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();

    console.log(data);

    const temperature = data.hourly.temperature_2m[0];
    const rain = data.hourly.rain[0];
    const isDay = data.hourly.is_day[0];
    const temperatureUnit = data.hourly_units.temperature_2m;
    const rainUnit = data.hourly_units.rain;

    const Temp = `Temperature: ${temperature} ${temperatureUnit}`;
    const Rain = `Rain: ${rain} ${rainUnit}`;
    const DayOrNight = isDay === 1 ? "Day" : "Night";

    return { Temp, Rain, DayOrNight };

} catch (error) {
    console.error("Error:", error);
    }
}

searchBtn.addEventListener("click", async function(){
    await main();
})

document.addEventListener("keypress", async function(event){
    if(event.key === "Enter"){
        await main();
    }
})

async function main(){

    if(isLoading) {
        return;
    }

    isLoading = true;

    try{
        if(input.value.trim() === ""){
            return;
        }

        city = input.value.trim();

        const { cityName, latitude, longitude } = await convertToLatLong(city);
    
        const { Temp, Rain, DayOrNight } = await getWeather(latitude, longitude);

        output.innerHTML = "";

        let h2 = document.createElement("h2");
        h2.textContent = `Weather in ${cityName}`;
        output.appendChild(h2);

        let p = document.createElement("p");
        p.classList.add("Temperature");
        p.textContent = Temp;

        let p1 = document.createElement("p");
        p1.classList.add("Rain");
        p1.textContent = Rain;

        let p2 = document.createElement("p");
        p2.classList.add("DayOrNight");
        p2.textContent = DayOrNight;

        output.appendChild(p);
        output.appendChild(p1);
        output.appendChild(p2);
    } catch(error){
        console.error("Error:", error);
    }
    finally{
        isLoading = false;
        input.value = "";
    }
}
