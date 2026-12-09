const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const recentSearchesContainer = document.getElementById('recentSearches');
const weatherResult = document.getElementById('weatherResult');

// جلب عمليات البحث المحفوظة عند فتح الصفحة
let recentCities = JSON.parse(localStorage.getItem('recentWeatherCities')) || [];
renderRecentCities();

// البحث عند الضغط على الزر أو زر Enter
searchBtn.addEventListener('click', () => {
    const city = cityInput.value.trim();
    if (city) {
        getWeather(city);
    }
});

cityInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        const city = cityInput.value.trim();
        if (city) {
            getWeather(city);
        }
    }
});

// دالة جلب بيانات الطقس باستخدام Fetch API
async function getWeather(cityName) {
    weatherResult.classList.remove('hidden');
    weatherResult.innerHTML = '<p>جاري تحميل بيانات الطقس...</p>';

    try {
        // 1. جلب إحداثيات المدينة (تم تقسيم الرابط لضمان عدم قصه)
        const geoBase = "https://geocoding-api." + "https://open-meteo.com";
        const geoUrl = `${geoBase}?name=${encodeURIComponent(cityName)}&count=1&language=ar&format=json`;
        
        const geoRes = await fetch(geoUrl);
        const geoData = await geoRes.json();

        if (!geoData.results || geoData.results.length === 0) {
            weatherResult.innerHTML = `<p class="error-msg">لم يتم العثور على المدينة "${cityName}". تأكد من كتابة الاسم بشكل صحيح.</p>`;
            return;
        }

        const place = geoData.results[0];
        const { latitude, longitude, name, country } = place;

        // 2. جلب حالة الطقس بناءً على الإحداثيات
        const weatherBase = "https://api." + "https://open-meteo.com";
        const weatherUrl = `${weatherBase}?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code`;
        
        const weatherRes = await fetch(weatherUrl);
        const weatherData = await weatherRes.json();
        const current = weatherData.current;

        // 3. عرض النتيجة
        weatherResult.innerHTML = `
            <h2>${name} ${country ? '- ' + country : ''}</h2>
            <p>${getWeatherDescription(current.weather_code)}</p>
            <div class="temp">${Math.round(current.temperature_2m)}°C</div>
            <div class="details">
                <span>💧 الرطوبة: ${current.relative_humidity_2m}%</span>
                <span>💨 سرعة الرياح: ${current.wind_speed_10m} كم/س</span>
            </div>
        `;

        // 4. حفظ المدينة في localStorage
        saveCity(name);

    } catch (error) {
        weatherResult.innerHTML = `<p class="error-msg">حدث خطأ في الاتصال بالشبكة. حاول مرة أخرى.</p>`;
    }
}

// ترجمة رمز الطقس إلى وصف عربي
function getWeatherDescription(code) {
    if (code === 0) return '☀️ سماء صافية';
    if (code >= 1 && code <= 3) return '⛅ غائم جزئياً';
    if (code >= 45 && code <= 48) return '🌫️ ضباب';
    if (code >= 51 && code <= 67) return '🌧️ أمطار';
    if (code >= 71 && code <= 77) return '❄️ ثلوج';
    if (code >= 80 && code <= 99) return '⛈️ زخات مطر وعواصف';
    return '🌤️ طقس معتدل';
}

// حفظ المدينة في التخزين المحلي
function saveCity(city) {
    recentCities = recentCities.filter(c => c.toLowerCase() !== city.toLowerCase());
    recentCities.unshift(city);
    if (recentCities.length > 5) {
        recentCities.pop();
    }
    localStorage.setItem('recentWeatherCities', JSON.stringify(recentCities));
    renderRecentCities();
}

// دالة حذف مدينة محددة من التخزين المحلي
function deleteCity(cityToDelete) {
    recentCities = recentCities.filter(c => c !== cityToDelete);
    localStorage.setItem('recentWeatherCities', JSON.stringify(recentCities));
    renderRecentCities();
}

// عرض أزرار عمليات البحث الأخيرة مع زر الحذف (×)
function renderRecentCities() {
    recentSearchesContainer.innerHTML = '';
    recentCities.forEach(city => {
        const btn = document.createElement('button');
        btn.className = 'recent-item';
        btn.style.display = 'inline-flex';
        btn.style.alignItems = 'center';
        btn.style.gap = '8px';

        const cityText = document.createElement('span');
        cityText.textContent = city;

        const deleteSpan = document.createElement('span');
        deleteSpan.textContent = '×';
        deleteSpan.title = 'حذف';
        deleteSpan.style.color = '#ff6b6b';
        deleteSpan.style.fontWeight = 'bold';
        deleteSpan.style.fontSize = '16px';
        deleteSpan.style.padding = '0 4px';

        deleteSpan.addEventListener('click', (e) => {
            e.stopPropagation();
            deleteCity(city);
        });

        btn.addEventListener('click', () => {
            cityInput.value = city;
            getWeather(city);
        });

        btn.appendChild(cityText);
        btn.appendChild(deleteSpan);
        recentSearchesContainer.appendChild(btn);
    });
}
