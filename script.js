// 城市数据
const cityData = {
    beijing: { name: "北京, 中国", latitude: 39.9042, longitude: 116.4074, altitude: 44 },
    shanghai: { name: "上海, 中国", latitude: 31.2304, longitude: 121.4737, altitude: 4 },
    guangzhou: { name: "广州, 中国", latitude: 23.1291, longitude: 113.2644, altitude: 21 },
    newyork: { name: "纽约, 美国", latitude: 40.7128, longitude: -74.0060, altitude: 10 },
    london: { name: "伦敦, 英国", latitude: 51.5074, longitude: -0.1278, altitude: 11 },
    tokyo: { name: "东京, 日本", latitude: 35.6762, longitude: 139.6503, altitude: 40 },
    sydney: { name: "悉尼, 澳大利亚", latitude: -33.8688, longitude: 151.2093, altitude: 3 },
    cairo: { name: "开罗, 埃及", latitude: 30.0444, longitude: 31.2357, altitude: 23 },
    rio: { name: "里约热内卢, 巴西", latitude: -22.9068, longitude: -43.1729, altitude: 8 },
    moscow: { name: "莫斯科, 俄罗斯", latitude: 55.7558, longitude: 37.6173, altitude: 156 }
};

// DOM 元素
const latitudeInput = document.getElementById('latitude');
const longitudeInput = document.getElementById('longitude');
const altitudeInput = document.getElementById('altitude');
const citySelect = document.getElementById('city-select');
const calculateBtn = document.getElementById('calculate-btn');
const resultContainer = document.getElementById('result-container');
const resultPlaceholder = document.querySelector('.result-placeholder');
const resultContent = document.querySelector('.result-content');
const loadingOverlay = document.getElementById('loading-overlay');
const errorToast = document.getElementById('error-toast');
const errorMessage = document.getElementById('error-message');
const successToast = document.getElementById('success-toast');
const successMessage = document.getElementById('success-message');
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const mobileMenu = document.querySelector('.mobile-menu');
const navbar = document.querySelector('.navbar');
const navLinks = document.querySelectorAll('.nav-link');
const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');

// 初始化地图
let map, marker;
function initMap() {
    // 默认中心位置（北京）
    map = L.map('map').setView([39.9042, 116.4074], 2);
    
    // 添加地图图层
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 18
    }).addTo(map);
    
    // 添加点击事件
    map.on('click', function(e) {
        const lat = e.latlng.lat.toFixed(6);
        const lng = e.latlng.lng.toFixed(6);
        
        // 更新输入框
        latitudeInput.value = lat;
        longitudeInput.value = lng;
        
        // 如果有海拔高度，使用它，否则默认为0
        const altitude = altitudeInput.value ? parseFloat(altitudeInput.value) : 0;
        
        // 添加或更新标记
        if (marker) {
            map.removeLayer(marker);
        }
        marker = L.marker([lat, lng]).addTo(map);
        marker.bindPopup(`纬度: ${lat}<br>经度: ${lng}<br>海拔: ${altitude}米`).openPopup();
        
        // 计算重力加速度
        calculateGravity(lat, lng, altitude);
    });
}

// 计算重力加速度
function calculateGravity(latitude, longitude, altitude = 0) {
    // 显示加载动画
    showLoading();
    
    // 模拟计算延迟，增强用户体验
    setTimeout(() => {
        try {
            // 将纬度转换为弧度
            const latRad = (latitude * Math.PI) / 180;
            
            // 国际标准重力公式（WGS 84）
            // g = 9.780327 × (1 + 0.0053024 × sin²(φ) - 0.0000058 × sin²(2φ)) - 0.000003086 × h
            const g0 = 9.780327;
            const sin2Lat = Math.sin(latRad) ** 2;
            const sin22Lat = Math.sin(2 * latRad) ** 2;
            const gLatitude = g0 * (1 + 0.0053024 * sin2Lat - 0.0000058 * sin22Lat);
            const g = gLatitude - 0.000003086 * altitude;
            
            // 四舍五入到小数点后4位
            const gravity = g.toFixed(4);
            
            // 查找最近的城市
            let nearestCity = "未知位置";
            let minDistance = Infinity;
            
            for (const [key, city] of Object.entries(cityData)) {
                const distance = calculateDistance(
                    latitude, 
                    longitude, 
                    city.latitude, 
                    city.longitude
                );
                
                if (distance < minDistance) {
                    minDistance = distance;
                    nearestCity = city.name;
                }
            }
            
            // 更新结果
            updateResult({
                latitude,
                longitude,
                altitude,
                gravity,
                nearestCity,
                calculationMethod: "国际标准重力公式 (WGS 84)"
            });
            
        } catch (error) {
            showError("计算过程中发生错误，请检查输入值");
            console.error(error);
        } finally {
            hideLoading();
        }
    }, 800);
}

// 计算两点之间的距离（公里）
function calculateDistance(lat1, lon1, lat2, lon2) {
    const R = 6371; // 地球半径（公里）
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos((lat1 * Math.PI) / 180) *
            Math.cos((lat2 * Math.PI) / 180) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}

// 更新结果显示
function updateResult(data) {
    // 如果结果容器不存在，创建它
    if (!resultContent) {
        createResultContent();
    }
    
    // 填充数据
    document.querySelector('.result-location').textContent = data.nearestCity;
    document.querySelector('.result-coordinates').textContent = 
        `${data.latitude}°, ${data.longitude}°`;
    document.querySelector('.result-altitude').textContent = 
        `${data.altitude} 米`;
    document.querySelector('.result-gravity').textContent = 
        `${data.gravity} m/s²`;
    document.querySelector('.result-method').textContent = 
        data.calculationMethod;
    
    // 显示结果，隐藏占位符
    resultPlaceholder.style.display = 'none';
    resultContent.classList.add('active');
}

// 创建结果内容元素
function createResultContent() {
    const resultContentDiv = document.createElement('div');
    resultContentDiv.className = 'result-content active';
    resultContentDiv.innerHTML = `
        <div class="result-item">
            <div class="result-label">位置</div>
            <div class="result-value result-location"></div>
        </div>
        <div class="result-item">
            <div class="result-label">坐标</div>
            <div class="result-value result-coordinates"></div>
        </div>
        <div class="result-item">
            <div class="result-label">海拔高度</div>
            <div class="result-value result-altitude"></div>
        </div>
        <div class="result-item">
            <div class="result-label">重力加速度</div>
            <div class="result-gravity"></div>
        </div>
        <div class="result-item">
            <div class="result-label">计算方法</div>
            <div class="result-value result-method"></div>
        </div>
        <div class="result-actions">
            <button class="btn-secondary copy-result">
                <i class="fas fa-copy"></i> 复制结果
            </button>
            <button class="btn-secondary share-result">
                <i class="fas fa-share-alt"></i> 分享
            </button>
        </div>
    `;
    
    // 添加到结果容器
    resultContainer.appendChild(resultContentDiv);
    
    // 添加事件监听器
    document.querySelector('.copy-result').addEventListener('click', copyResult);
    document.querySelector('.share-result').addEventListener('click', shareResult);
}

// 复制结果到剪贴板
function copyResult() {
    const location = document.querySelector('.result-location').textContent;
    const coordinates = document.querySelector('.result-coordinates').textContent;
    const altitude = document.querySelector('.result-altitude').textContent;
    const gravity = document.querySelector('.result-gravity').textContent;
    
    const textToCopy = `重力加速度查询结果
位置: ${location}
坐标: ${coordinates}
海拔高度: ${altitude}
重力加速度: ${gravity}`;
    
    navigator.clipboard.writeText(textToCopy).then(() => {
        showSuccess("结果已复制到剪贴板");
    }).catch(err => {
        showError("复制失败，请手动复制");
        console.error(err);
    });
}

// 分享结果
function shareResult() {
    const location = document.querySelector('.result-location').textContent;
    const gravity = document.querySelector('.result-gravity').textContent;
    
    const textToShare = `我在 Gravity Calculator 查询了${location}的重力加速度，结果为${gravity}。快来试试吧！`;
    const url = window.location.href;
    
    if (navigator.share) {
        navigator.share({
            title: "重力加速度查询结果",
            text: textToShare,
            url: url
        }).catch(err => {
            console.error(err);
        });
    } else {
        // 如果不支持 Web Share API，复制链接到剪贴板
        navigator.clipboard.writeText(`${textToShare} ${url}`).then(() => {
            showSuccess("链接已复制到剪贴板");
        }).catch(err => {
            showError("复制失败，请手动复制");
            console.error(err);
        });
    }
}

// 验证输入
function validateInputs() {
    const lat = parseFloat(latitudeInput.value);
    const lng = parseFloat(longitudeInput.value);
    const alt = altitudeInput.value ? parseFloat(altitudeInput.value) : 0;
    
    // 验证纬度
    if (isNaN(lat) || lat < -90 || lat > 90) {
        showError("请输入有效的纬度（范围：-90 至 90）");
        latitudeInput.focus();
        return false;
    }
    
    // 验证经度
    if (isNaN(lng) || lng < -180 || lng > 180) {
        showError("请输入有效的经度（范围：-180 至 180）");
        longitudeInput.focus();
        return false;
    }
    
    // 验证海拔
    if (!isNaN(alt) && (alt < 0 || alt > 8848)) {
        showError("请输入有效的海拔高度（范围：0 至 8848米）");
        altitudeInput.focus();
        return false;
    }
    
    return true;
}

// 显示加载动画
function showLoading() {
    loadingOverlay.classList.remove('hidden');
}

// 隐藏加载动画
function hideLoading() {
    loadingOverlay.classList.add('hidden');
}

// 显示错误提示
function showError(message) {
    errorMessage.textContent = message;
    errorToast.classList.add('active');
    
    // 3秒后自动隐藏
    setTimeout(() => {
        errorToast.classList.remove('active');
    }, 3000);
}

// 显示成功提示
function showSuccess(message) {
    successMessage.textContent = message;
    successToast.classList.add('active');
    
    // 2秒后自动隐藏
    setTimeout(() => {
        successToast.classList.remove('active');
    }, 2000);
}

// 初始化图表
function initChart() {
    const ctx = document.getElementById('gravity-chart').getContext('2d');
    
    // 生成数据
    const latitudes = [];
    const gravityValues = [];
    
    for (let lat = -90; lat <= 90; lat += 5) {
        latitudes.push(lat);
        
        // 计算该纬度的重力加速度（海平面）
        const latRad = (lat * Math.PI) / 180;
        const g0 = 9.780327;
        const sin2Lat = Math.sin(latRad) ** 2;
        const sin22Lat = Math.sin(2 * latRad) ** 2;
        const g = g0 * (1 + 0.0053024 * sin2Lat - 0.0000058 * sin22Lat);
        
        gravityValues.push(parseFloat(g.toFixed(4)));
    }
    
    // 创建图表
    new Chart(ctx, {
        type: 'line',
        data: {
            labels: latitudes,
            datasets: [{
                label: '重力加速度 (m/s²)',
                data: gravityValues,
                borderColor: '#0070f3',
                backgroundColor: 'rgba(0, 112, 243, 0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointRadius: 0,
                pointHoverRadius: 5,
                pointHoverBackgroundColor: '#0070f3'
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: {
                    title: {
                        display: true,
                        text: '纬度 (°)'
                    },
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                },
                y: {
                    title: {
                        display: true,
                        text: '重力加速度 (m/s²)'
                    },
                    min: 9.77,
                    max: 9.84,
                    grid: {
                        color: 'rgba(0, 0, 0, 0.05)'
                    }
                }
            },
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        title: function(context) {
                            return `纬度: ${context[0].label}°`;
                        },
                        label: function(context) {
                            return `重力加速度: ${context.raw} m/s²`;
                        }
                    }
                }
            },
            interaction: {
                intersect: false,
                mode: 'index'
            }
        }
    });
}

// 事件监听器
function setupEventListeners() {
    // 计算按钮点击事件
    calculateBtn.addEventListener('click', () => {
        if (validateInputs()) {
            const lat = parseFloat(latitudeInput.value);
            const lng = parseFloat(longitudeInput.value);
            const alt = altitudeInput.value ? parseFloat(altitudeInput.value) : 0;
            
            // 添加或更新地图标记
            if (marker) {
                map.removeLayer(marker);
            }
            marker = L.marker([lat, lng]).addTo(map);
            marker.bindPopup(`纬度: ${lat}<br>经度: ${lng}<br>海拔: ${alt}米`).openPopup();
            map.setView([lat, lng], 5);
            
            // 计算重力加速度
            calculateGravity(lat, lng, alt);
        }
    });
    
    // 城市选择事件
    citySelect.addEventListener('change', () => {
        const cityKey = citySelect.value;
        if (cityKey && cityData[cityKey]) {
            const city = cityData[cityKey];
            latitudeInput.value = city.latitude;
            longitudeInput.value = city.longitude;
            altitudeInput.value = city.altitude;
            
            // 添加或更新地图标记
            if (marker) {
                map.removeLayer(marker);
            }
            marker = L.marker([city.latitude, city.longitude]).addTo(map);
            marker.bindPopup(`纬度: ${city.latitude}<br>经度: ${city.longitude}<br>海拔: ${city.altitude}米`).openPopup();
            map.setView([city.latitude, city.longitude], 5);
            
            // 计算重力加速度
            calculateGravity(city.latitude, city.longitude, city.altitude);
        }
    });
    
    // 移动端菜单按钮点击事件
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('active');
    });
    
    // 导航链接点击事件
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            // 移除所有活动状态
            navLinks.forEach(l => l.classList.remove('active'));
            // 添加当前链接的活动状态
            link.classList.add('active');
            
            // 如果是移动端，点击后关闭菜单
            if (mobileMenu.classList.contains('active')) {
                mobileMenu.classList.remove('active');
            }
        });
    });
    
    // 移动端导航链接点击事件
    mobileNavLinks.forEach(link => {
        link.addEventListener('click', () => {
            // 关闭菜单
            mobileMenu.classList.remove('active');
            
            // 更新桌面端导航链接的活动状态
            const targetId = link.getAttribute('href').substring(1);
            navLinks.forEach(l => {
                l.classList.remove('active');
                if (l.getAttribute('href') === `#${targetId}`) {
                    l.classList.add('active');
                }
            });
        });
    });
    
    // 输入框实时验证
    latitudeInput.addEventListener('input', () => {
        const lat = parseFloat(latitudeInput.value);
        if (!isNaN(lat) && (lat < -90 || lat > 90)) {
            latitudeInput.style.borderColor = 'var(--danger-color)';
        } else {
            latitudeInput.style.borderColor = '';
        }
    });
    
    longitudeInput.addEventListener('input', () => {
        const lng = parseFloat(longitudeInput.value);
        if (!isNaN(lng) && (lng < -180 || lng > 180)) {
            longitudeInput.style.borderColor = 'var(--danger-color)';
        } else {
            longitudeInput.style.borderColor = '';
        }
    });
    
    altitudeInput.addEventListener('input', () => {
        const alt = parseFloat(altitudeInput.value);
        if (!isNaN(alt) && (alt < 0 || alt > 8848)) {
            altitudeInput.style.borderColor = 'var(--danger-color)';
        } else {
            altitudeInput.style.borderColor = '';
        }
    });
    
    // 关闭提示框按钮
    document.querySelectorAll('.toast-close').forEach(btn => {
        btn.addEventListener('click', () => {
            btn.parentElement.classList.remove('active');
        });
    });
    
    // 滚动事件，改变导航栏样式
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', () => {
    // 初始化地图
    initMap();
    
    // 初始化图表
    initChart();
    
    // 设置事件监听器
    setupEventListeners();
    
    // 为结果容器创建内容
    createResultContent();
    
    // 默认隐藏结果内容，显示占位符
    resultContent.classList.remove('active');
    resultPlaceholder.style.display = 'flex';
});