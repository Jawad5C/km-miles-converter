// Distance Converter Application
// Handles bidirectional conversion between kilometers and miles

class DistanceConverter {
    constructor() {
        this.kmInput = document.getElementById('km-input');
        this.milesInput = document.getElementById('miles-input');
        this.swapButton = document.getElementById('swap-btn');
        
        // Conversion constants
        this.KM_TO_MILES = 0.621371;
        this.MILES_TO_KM = 1.60934;
        
        this.init();
    }
    
    init() {
        // Add event listeners
        this.kmInput.addEventListener('input', () => this.convertKmToMiles());
        this.milesInput.addEventListener('input', () => this.convertMilesToKm());
        this.swapButton.addEventListener('click', () => this.swapConversion());
        
        // Add keyboard shortcuts
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
        
        // Clear inputs on page load
        this.clearInputs();
        
        // Focus on first input
        this.kmInput.focus();
    }
    
    convertKmToMiles() {
        const kmValue = parseFloat(this.kmInput.value);
        
        if (isNaN(kmValue) || kmValue < 0) {
            this.milesInput.value = '';
            return;
        }
        
        const milesValue = kmValue * this.KM_TO_MILES;
        this.milesInput.value = this.formatNumber(milesValue);
        
        // Add visual feedback
        this.addConversionFeedback('km', 'miles', kmValue, milesValue);
    }
    
    convertMilesToKm() {
        const milesValue = parseFloat(this.milesInput.value);
        
        if (isNaN(milesValue) || milesValue < 0) {
            this.kmInput.value = '';
            return;
        }
        
        const kmValue = milesValue * this.MILES_TO_KM;
        this.kmInput.value = this.formatNumber(kmValue);
        
        // Add visual feedback
        this.addConversionFeedback('miles', 'km', milesValue, kmValue);
    }
    
    swapConversion() {
        // Get current values
        const kmValue = this.kmInput.value;
        const milesValue = this.milesInput.value;
        
        // Swap the values
        this.kmInput.value = milesValue;
        this.milesInput.value = kmValue;
        
        // Trigger conversion based on which field has a value
        if (kmValue && !milesValue) {
            this.convertKmToMiles();
        } else if (milesValue && !kmValue) {
            this.convertMilesToKm();
        } else if (kmValue && milesValue) {
            // Both have values, just swap them
            this.kmInput.value = milesValue;
            this.milesInput.value = kmValue;
        }
        
        // Add swap animation
        this.animateSwap();
    }
    
    formatNumber(num) {
        // Format number to appropriate decimal places
        if (num >= 1000) {
            return num.toFixed(2);
        } else if (num >= 1) {
            return num.toFixed(3);
        } else {
            return num.toFixed(6);
        }
    }
    
    addConversionFeedback(fromUnit, toUnit, fromValue, toValue) {
        // Create or update conversion feedback
        let feedback = document.querySelector('.conversion-feedback');
        
        if (!feedback) {
            feedback = document.createElement('div');
            feedback.className = 'conversion-feedback';
            feedback.style.cssText = `
                position: fixed;
                top: 20px;
                right: 20px;
                background: rgba(102, 126, 234, 0.95);
                color: white;
                padding: 1rem 1.5rem;
                border-radius: 12px;
                font-size: 0.9rem;
                font-weight: 500;
                box-shadow: 0 8px 20px rgba(0, 0, 0, 0.15);
                backdrop-filter: blur(10px);
                z-index: 1000;
                transform: translateX(100%);
                transition: transform 0.3s ease;
            `;
            document.body.appendChild(feedback);
        }
        
        feedback.innerHTML = `
            <div style="display: flex; align-items: center; gap: 0.5rem;">
                <span>${this.formatNumber(fromValue)} ${fromUnit} = ${this.formatNumber(toValue)} ${toUnit}</span>
                <button onclick="this.parentElement.parentElement.remove()" style="
                    background: none;
                    border: none;
                    color: white;
                    cursor: pointer;
                    font-size: 1.2rem;
                    padding: 0;
                    margin-left: 0.5rem;
                ">×</button>
            </div>
        `;
        
        // Animate in
        setTimeout(() => {
            feedback.style.transform = 'translateX(0)';
        }, 10);
        
        // Auto remove after 3 seconds
        setTimeout(() => {
            if (feedback.parentElement) {
                feedback.style.transform = 'translateX(100%)';
                setTimeout(() => {
                    if (feedback.parentElement) {
                        feedback.remove();
                    }
                }, 300);
            }
        }, 3000);
    }
    
    animateSwap() {
        // Add rotation animation to swap button
        this.swapButton.style.transform = 'rotate(180deg)';
        setTimeout(() => {
            this.swapButton.style.transform = '';
        }, 300);
    }
    
    clearInputs() {
        this.kmInput.value = '';
        this.milesInput.value = '';
    }
    
    handleKeyboard(e) {
        // Keyboard shortcuts
        if (e.ctrlKey || e.metaKey) {
            switch(e.key) {
                case 'k':
                    e.preventDefault();
                    this.kmInput.focus();
                    break;
                case 'm':
                    e.preventDefault();
                    this.milesInput.focus();
                    break;
                case 'r':
                    e.preventDefault();
                    this.clearInputs();
                    break;
            }
        }
        
        // Enter key to swap
        if (e.key === 'Enter' && (e.target === this.kmInput || e.target === this.milesInput)) {
            e.preventDefault();
            this.swapConversion();
        }
        
        // Escape to clear
        if (e.key === 'Escape') {
            this.clearInputs();
            this.kmInput.focus();
        }
    }
}

// Utility functions for additional features
class ConverterUtils {
    static validateInput(value) {
        const num = parseFloat(value);
        return !isNaN(num) && num >= 0 && isFinite(num);
    }
    
    static getConversionHistory() {
        return JSON.parse(localStorage.getItem('conversionHistory') || '[]');
    }
    
    static saveConversion(from, to, fromValue, toValue) {
        const history = this.getConversionHistory();
        const conversion = {
            timestamp: new Date().toISOString(),
            from: from,
            to: to,
            fromValue: fromValue,
            toValue: toValue
        };
        
        history.unshift(conversion);
        
        // Keep only last 10 conversions
        if (history.length > 10) {
            history.splice(10);
        }
        
        localStorage.setItem('conversionHistory', JSON.stringify(history));
    }
    
    static formatDistance(value, unit) {
        if (value >= 1000000) {
            return `${(value / 1000000).toFixed(2)}M ${unit}`;
        } else if (value >= 1000) {
            return `${(value / 1000).toFixed(2)}K ${unit}`;
        } else {
            return `${value.toFixed(2)} ${unit}`;
        }
    }
}

// Initialize the converter when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const converter = new DistanceConverter();
    
    // Add some helpful tips
    console.log(`
    🚀 Distance Converter Tips:
    • Use Ctrl/Cmd + K to focus kilometers input
    • Use Ctrl/Cmd + M to focus miles input  
    • Use Ctrl/Cmd + R to reset
    • Press Enter to swap conversion
    • Press Escape to clear inputs
    `);
    
    // Add keyboard shortcuts info to page
    const shortcutsInfo = document.createElement('div');
    shortcutsInfo.innerHTML = `
        <div style="
            position: fixed;
            bottom: 20px;
            left: 20px;
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 1rem;
            border-radius: 8px;
            font-size: 0.8rem;
            max-width: 200px;
            opacity: 0;
            transition: opacity 0.3s ease;
            z-index: 1000;
        " id="shortcuts-info">
            <strong>Keyboard Shortcuts:</strong><br>
            Ctrl+K: Focus KM<br>
            Ctrl+M: Focus Miles<br>
            Enter: Swap<br>
            Escape: Clear
        </div>
    `;
    document.body.appendChild(shortcutsInfo);
    
    // Show shortcuts on first interaction
    let shortcutsShown = false;
    const showShortcuts = () => {
        if (!shortcutsShown) {
            document.getElementById('shortcuts-info').style.opacity = '1';
            shortcutsShown = true;
            setTimeout(() => {
                document.getElementById('shortcuts-info').style.opacity = '0';
            }, 5000);
        }
    };
    
    document.addEventListener('keydown', showShortcuts);
    document.addEventListener('click', showShortcuts);
});

// Export for potential module usage
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { DistanceConverter, ConverterUtils };
}
