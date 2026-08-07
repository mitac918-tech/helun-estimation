/* ==========================================================================
   合綸工程顧問股份有限公司 - 官方網站 JavaScript
   實作功能：即時試算器、雙向坪數換算、LINE複製剪貼簿、摺疊問答、RWD選單
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    
    // ==========================================
    // 1. 導覽列滾動效果與行動版選單
    // ==========================================
    const header = document.querySelector('.main-header');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const navMenu = document.getElementById('navMenu');
    const navLinks = document.querySelectorAll('.nav-link, .nav-btn');

    // 滾動時改變導覽列底色
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    // 行動版漢堡選單切換
    mobileMenuBtn.addEventListener('click', () => {
        mobileMenuBtn.classList.toggle('active');
        navMenu.classList.toggle('active');
    });

    // 點擊選單連結後自動關閉選單
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenuBtn.classList.remove('active');
            navMenu.classList.remove('active');
        });
    });


    // ==========================================
    // 2. 摺疊式常見問題 (FAQ Accordion)
    // ==========================================
    const faqQuestions = document.querySelectorAll('.faq-question');

    faqQuestions.forEach(question => {
        question.addEventListener('click', () => {
            const item = question.parentElement;
            const answer = question.nextElementSibling;
            const isActive = item.classList.contains('active');

            // 先關閉其他所有的問答項
            document.querySelectorAll('.faq-item').forEach(otherItem => {
                otherItem.classList.remove('active');
                otherItem.querySelector('.faq-answer').style.maxHeight = null;
            });

            // 如果原本非開啟，則開啟它
            if (!isActive) {
                item.classList.add('active');
                answer.style.maxHeight = answer.scrollHeight + 'px';
            }
        });
    });


    // ==========================================
    // 3. 回頂部按鈕 (Back to Top)
    // ==========================================
    const backToTopBtn = document.getElementById('backToTop');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 400) {
            backToTopBtn.classList.add('show');
        } else {
            backToTopBtn.classList.remove('show');
        }
    });

    backToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });


    // ==========================================
    // 4. 線上費用估算小工具 (Estimator Calculator)
    // ==========================================
    const calcService = document.getElementById('calcService');
    const calcPing = document.getElementById('calcPing');
    const calcM2 = document.getElementById('calcM2');
    const calcHouse = document.getElementById('calcHouse');
    
    const buildingInputGroup = document.getElementById('buildingInputGroup');
    const townhouseInputGroup = document.getElementById('townhouseInputGroup');
    
    const resPrice = document.getElementById('resPrice');
    const resSize = document.getElementById('resSize');
    const resTotal = document.getElementById('resTotal');
    const calculatorLineBtn = document.getElementById('calculatorLineBtn');
    const calcWarning = document.getElementById('calcWarning');

    // 換算常數：1坪 = 3.305785 平方公尺
    const PING_TO_M2 = 3.305785;

    // 根據選擇的服務切換輸入介面
    calcService.addEventListener('change', () => {
        const selectedOption = calcService.options[calcService.selectedIndex];
        const serviceType = selectedOption.getAttribute('data-type');

        if (serviceType === 'building') {
            buildingInputGroup.style.display = 'flex';
            townhouseInputGroup.style.display = 'none';
        } else if (serviceType === 'townhouse') {
            buildingInputGroup.style.display = 'none';
            townhouseInputGroup.style.display = 'block';
        }

        calculateCost();
    });

    // 雙向面積換算：輸入坪數 -> 自動換算平方公尺
    calcPing.addEventListener('input', () => {
        const pingVal = parseFloat(calcPing.value);
        if (!isNaN(pingVal) && pingVal > 0) {
            calcM2.value = (pingVal * PING_TO_M2).toFixed(2);
        } else {
            calcM2.value = '';
        }
        calculateCost();
    });

    // 雙向面積換算：輸入平方公尺 -> 自動換算坪數
    calcM2.addEventListener('input', () => {
        const m2Val = parseFloat(calcM2.value);
        if (!isNaN(m2Val) && m2Val > 0) {
            calcPing.value = (m2Val / PING_TO_M2).toFixed(2);
        } else {
            calcPing.value = '';
        }
        calculateCost();
    });

    // 透天戶數變更
    calcHouse.addEventListener('input', () => {
        calculateCost();
    });

    // 主計算邏輯
    function calculateCost() {
        const selectedOption = calcService.options[calcService.selectedIndex];
        const unitPrice = parseFloat(selectedOption.getAttribute('data-price'));
        const serviceType = selectedOption.getAttribute('data-type');
        const serviceName = selectedOption.text.split(' (')[0];
        
        let totalCost = 0;
        let scaleText = '';
        let priceText = '';

        if (serviceType === 'building') {
            const m2Val = parseFloat(calcM2.value);
            if (!isNaN(m2Val) && m2Val > 0) {
                totalCost = Math.round(m2Val * unitPrice);
                scaleText = `${m2Val.toFixed(2)} M² (約 ${parseFloat(calcPing.value || 0).toFixed(1)} 坪)`;
            } else {
                totalCost = 0;
                scaleText = '0 M²';
            }
            priceText = `${unitPrice} 元 / 平方公尺`;
        } else if (serviceType === 'townhouse') {
            const houseVal = parseInt(calcHouse.value);
            if (!isNaN(houseVal) && houseVal > 0) {
                totalCost = houseVal * unitPrice;
                scaleText = `${houseVal} 戶`;
            } else {
                totalCost = 0;
                scaleText = '0 戶';
            }
            priceText = `${unitPrice.toLocaleString()} 元 / 戶`;
        }

        // 渲染畫面數值
        resPrice.textContent = priceText;
        resSize.textContent = scaleText;
        resTotal.textContent = `NT$ ${totalCost.toLocaleString()}`;

        // 判斷低於基本收費標準 (10,000 元)
        let warningText = '';
        if (totalCost > 0 && totalCost < 10000) {
            calcWarning.style.display = 'block';
            warningText = `（⚠️此預估金額低於本公司基本收費標準，詳細費用依報價為主）`;
        } else {
            calcWarning.style.display = 'none';
        }

        // 動態生成複製內容 & 更新 LINE 按鈕點擊行為
        calculatorLineBtn.setAttribute('data-summary', 
            `【合綸工程顧問 - 線上試算結果】\n` +
            `委託項目：${serviceName}\n` +
            `服務單價：${priceText}\n` +
            `建案規模：${scaleText}\n` +
            `預估服務費用約：NT$ ${totalCost.toLocaleString()} 元` + (warningText ? `\n${warningText}` : '') + `\n` +
            `* 實際費用以胡小姐評估圖面後正式報價為準。`
        );
    }

    // LINE 按鈕點擊：複製結果至剪貼簿，然後開啟 LINE 連結
    calculatorLineBtn.addEventListener('click', (e) => {
        const summaryText = calculatorLineBtn.getAttribute('data-summary');
        
        if (summaryText) {
            // 嘗試複製至剪貼簿
            navigator.clipboard.writeText(summaryText)
                .then(() => {
                    showToast('✅ 已為您複製估算結果！\n加入 LINE 好友後，可直接貼上訊息傳送給我們諮詢。');
                })
                .catch(err => {
                    console.error('複製失敗:', err);
                });
        }
    });

    // 提示 Toast 元件
    function showToast(message) {
        // 如果網頁中已存在 toast 則移除
        const existingToast = document.querySelector('.toast-notification');
        if (existingToast) {
            existingToast.remove();
        }

        const toast = document.createElement('div');
        toast.className = 'toast-notification';
        toast.innerHTML = message.replace(/\n/g, '<br>');
        
        // 套用樣式
        Object.assign(toast.style, {
            position: 'fixed',
            bottom: '90px',
            left: '50%',
            transform: 'translateX(-50%) translateY(20px)',
            backgroundColor: 'rgba(26, 32, 34, 0.95)',
            color: '#ffffff',
            padding: '16px 24px',
            borderRadius: '8px',
            fontSize: '0.9rem',
            lineHeight: '1.5',
            textAlign: 'center',
            boxShadow: '0 10px 30px rgba(0,0,0,0.3)',
            border: '1px solid var(--primary-color)',
            zIndex: '9999',
            opacity: '0',
            transition: 'all 0.4s ease'
        });

        document.body.appendChild(toast);

        // 強制重繪以觸發動畫
        toast.offsetHeight;

        // 顯示
        toast.style.transform = 'translateX(-50%) translateY(0)';
        toast.style.opacity = '1';

        // 3秒後消失
        setTimeout(() => {
            toast.style.transform = 'translateX(-50%) translateY(-20px)';
            toast.style.opacity = '0';
            setTimeout(() => {
                toast.remove();
            }, 400);
        }, 4000);
    }

    // ==========================================
    // 5. Google Analytics (GA4) 事件追蹤
    // ==========================================
    function trackGAEvent(action, category, label) {
        if (typeof gtag === 'function') {
            gtag('event', action, {
                'event_category': category,
                'event_label': label
            });
        }
    }

    // 追蹤所有 LINE 諮詢點擊
    document.querySelectorAll('a[href*="line.me"]').forEach(btn => {
        btn.addEventListener('click', () => {
            const context = btn.id === 'calculatorLineBtn' ? '估算器結果' : '一般諮詢';
            trackGAEvent('click_line', '聯絡管道點擊', `加入LINE-${context}`);
        });
    });

    // 追蹤所有電話點擊
    document.querySelectorAll('a[href^="tel:"]').forEach(btn => {
        btn.addEventListener('click', () => {
            trackGAEvent('click_phone', '聯絡管道點擊', '撥打行動電話');
        });
    });

    // 追蹤所有 Email 點擊
    document.querySelectorAll('a[href^="mailto:"]').forEach(btn => {
        btn.addEventListener('click', () => {
            trackGAEvent('click_email', '聯絡管道點擊', '發送Email郵件');
        });
    });

    // 初始化計算
    calculateCost();
});
