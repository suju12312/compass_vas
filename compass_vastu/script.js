document.addEventListener('DOMContentLoaded', () => {
    const startBtn = document.getElementById('start-btn');
    const generatePdfBtn = document.getElementById('generate-pdf');
    const currentDirectionEl = document.getElementById('current-direction');
    const vastuStatusEl = document.getElementById('vastu-status');
    const compassInner = document.querySelector('.compass-inner');
    const analysisContent = document.getElementById('analysis-content');
    
    let compassStarted = false;
    let currentDirection = '';
    
    // Vastu guidelines for different directions
    const vastuGuidelines = {
        'उत्तर': {
            status: 'शुभ',
            class: 'good',
            details: 'उत्तर दिशा कुबेर की दिशा है। यह धन और समृद्धि का प्रतीक है। इस दिशा में मुख्य द्वार होना शुभ माना जाता है।'
        },
        'पूर्व': {
            status: 'अति शुभ',
            class: 'good',
            details: 'पूर्व दिशा सूर्य की दिशा है। यह ऊर्जा, स्वास्थ्य और सकारात्मकता का प्रतीक है। इस दिशा में मुख्य द्वार या खिड़कियां होना बहुत शुभ माना जाता है।'
        },
        'दक्षिण': {
            status: 'अशुभ',
            class: 'bad',
            details: 'दक्षिण दिशा यम की दिशा है। इस दिशा में मुख्य द्वार बनाने से बचना चाहिए। हालांकि, दक्षिण-पूर्व दिशा में रसोई बनाना शुभ माना जाता है।'
        },
        'पश्चिम': {
            status: 'सामान्य',
            class: 'neutral',
            details: 'पश्चिम दिशा वरुण की दिशा है। यह सामान्य रूप से शुभ मानी जाती है, लेकिन पूर्व या उत्तर की तुलना में कम शुभ है।'
        },
        'उत्तर-पूर्व': {
            status: 'अति शुभ',
            class: 'good',
            details: 'उत्तर-पूर्व (ईशान) दिशा को सबसे शुभ माना जाता है। यहां पूजा घर या मंदिर बनाना उत्तम होता है।'
        },
        'दक्षिण-पूर्व': {
            status: 'शुभ',
            class: 'good',
            details: 'दक्षिण-पूर्व (आग्नेय) दिशा अग्नि की दिशा है। यहां रसोई बनाना शुभ माना जाता है।'
        },
        'दक्षिण-पश्चिम': {
            status: 'अशुभ',
            class: 'bad',
            details: 'दक्षिण-पश्चिम (नैऋत्य) दिशा को सबसे भारी दिशा माना जाता है। यहां मास्टर बेडरूम या भंडार कक्ष बनाना उचित है, लेकिन मुख्य द्वार नहीं।'
        },
        'उत्तर-पश्चिम': {
            status: 'सामान्य',
            class: 'neutral',
            details: 'उत्तर-पश्चिम (वायव्य) दिशा वायु की दिशा है। यहां अतिथि कक्ष या बच्चों का कमरा बनाना उचित है।'
        }
    };
    
    // Start compass functionality
    startBtn.addEventListener('click', () => {
        if (compassStarted) {
            stopCompass();
            startBtn.textContent = 'कंपास शुरू करें';
            compassStarted = false;
        } else {
            startCompass();
            startBtn.textContent = 'कंपास बंद करें';
            compassStarted = true;
        }
    });
    
    // Generate PDF report
    generatePdfBtn.addEventListener('click', generatePDF);
    
    function startCompass() {
        if (window.DeviceOrientationEvent) {
            // Request permission for iOS 13+ devices
            if (typeof DeviceOrientationEvent.requestPermission === 'function') {
                DeviceOrientationEvent.requestPermission()
                    .then(permissionState => {
                        if (permissionState === 'granted') {
                            window.addEventListener('deviceorientation', handleOrientation);
                        } else {
                            alert('कंपास का उपयोग करने के लिए अनुमति आवश्यक है।');
                        }
                    })
                    .catch(console.error);
            } else {
                // Handle regular non-iOS 13+ devices
                window.addEventListener('deviceorientation', handleOrientation);
            }
        } else {
            alert('आपका डिवाइस कंपास का समर्थन नहीं करता है।');
        }
    }
    
    function stopCompass() {
        window.removeEventListener('deviceorientation', handleOrientation);
    }
    
    function handleOrientation(event) {
        // For devices that use different coordinate systems
        let heading;
        
        if (event.webkitCompassHeading) {
            // iOS devices
            heading = event.webkitCompassHeading;
        } else if (event.alpha) {
            // Android devices
            heading = 360 - event.alpha;
        } else {
            alert('आपका डिवाइस कंपास का समर्थन नहीं करता है।');
            return;
        }
        
        // Rotate compass needle
        compassInner.style.transform = `rotate(${heading}deg)`;
        
        // Determine direction
        const direction = getDirection(heading);
        currentDirectionEl.textContent = direction;
        currentDirection = direction;
        
        // Update Vastu status
        updateVastuStatus(direction);
    }
    
    function getDirection(heading) {
        if (heading >= 337.5 || heading < 22.5) {
            return 'उत्तर';
        } else if (heading >= 22.5 && heading < 67.5) {
            return 'उत्तर-पूर्व';
        } else if (heading >= 67.5 && heading < 112.5) {
            return 'पूर्व';
        } else if (heading >= 112.5 && heading < 157.5) {
            return 'दक्षिण-पूर्व';
        } else if (heading >= 157.5 && heading < 202.5) {
            return 'दक्षिण';
        } else if (heading >= 202.5 && heading < 247.5) {
            return 'दक्षिण-पश्चिम';
        } else if (heading >= 247.5 && heading < 292.5) {
            return 'पश्चिम';
        } else if (heading >= 292.5 && heading < 337.5) {
            return 'उत्तर-पश्चिम';
        }
    }
    
    function updateVastuStatus(direction) {
        if (!direction || !vastuGuidelines[direction]) return;
        
        const guideline = vastuGuidelines[direction];
        vastuStatusEl.textContent = guideline.status;
        vastuStatusEl.className = guideline.class;
        
        // Update analysis content
        analysisContent.innerHTML = `
            <p><strong>दिशा:</strong> ${direction}</p>
            <p><strong>वास्तु स्थिति:</strong> <span class="${guideline.class}">${guideline.status}</span></p>
            <p><strong>विश्लेषण:</strong> ${guideline.details}</p>
            <p><strong>सुझाव:</strong></p>
            <ul>
                ${getVastuSuggestions(direction)}
            </ul>
        `;
    }
    
    function getVastuSuggestions(direction) {
        switch (direction) {
            case 'उत्तर':
                return `
                    <li>इस दिशा में मुख्य द्वार बनाना शुभ है।</li>
                    <li>यहां पानी का स्रोत जैसे कुआं या पानी की टंकी रखना अच्छा है।</li>
                    <li>इस दिशा में खुली जगह रखें।</li>
                `;
            case 'पूर्व':
                return `
                    <li>इस दिशा में मुख्य द्वार या खिड़कियां बनाना अति शुभ है।</li>
                    <li>यहां प्रकाश और हवा का प्रवेश होना चाहिए।</li>
                    <li>इस दिशा में बाथरूम या शौचालय न बनाएं।</li>
                `;
            case 'दक्षिण':
                return `
                    <li>इस दिशा में मुख्य द्वार न बनाएं।</li>
                    <li>यहां भारी वस्तुएं जैसे अलमारी या सीढ़ियां बना सकते हैं।</li>
                    <li>इस दिशा में ऊंची दीवार बनाना शुभ है।</li>
                `;
            case 'पश्चिम':
                return `
                    <li>इस दिशा में मुख्य द्वार बना सकते हैं।</li>
                    <li>यहां बेडरूम बनाना उचित है।</li>
                    <li>इस दिशा में भंडार कक्ष बना सकते हैं।</li>
                `;
            case 'उत्तर-पूर्व':
                return `
                    <li>यहां पूजा घर या मंदिर बनाना सर्वोत्तम है।</li>
                    <li>इस दिशा में खुली जगह और प्रकाश होना चाहिए।</li>
                    <li>यहां भारी वस्तुएं न रखें।</li>
                `;
            case 'दक्षिण-पूर्व':
                return `
                    <li>यहां रसोई बनाना शुभ है।</li>
                    <li>इस दिशा में अग्नि से संबंधित उपकरण रखें।</li>
                    <li>यहां प्रकाश का प्रवेश होना चाहिए।</li>
                `;
            case 'दक्षिण-पश्चिम':
                return `
                    <li>यहां मास्टर बेडरूम बनाना उचित है।</li>
                    <li>इस दिशा में भारी वस्तुएं रखें।</li>
                    <li>यहां मुख्य द्वार न बनाएं।</li>
                `;
            case 'उत्तर-पश्चिम':
                return `
                    <li>यहां अतिथि कक्ष या बच्चों का कमरा बना सकते हैं।</li>
                    <li>इस दिशा में शौचालय बनाना उचित है।</li>
                    <li>यहां भंडार कक्ष भी बना सकते हैं।</li>
                `;
            default:
                return '<li>कृपया सही दिशा का चयन करें।</li>';
        }
    }
    
    function generatePDF() {
        if (!currentDirection) {
            alert('पहले कंपास का उपयोग करके दिशा जांचें।');
            return;
        }
        
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF();
        
        // Add title
        doc.setFontSize(20);
        doc.text('वास्तु कंपास रिपोर्ट', 105, 20, { align: 'center' });
        
        // Add date and time
        const now = new Date();
        doc.setFontSize(12);
        doc.text(`दिनांक: ${now.toLocaleDateString()}`, 20, 30);
        doc.text(`समय: ${now.toLocaleTimeString()}`, 20, 40);
        
        // Add direction info
        doc.setFontSize(16);
        doc.text('दिशा विश्लेषण:', 20, 60);
        
        doc.setFontSize(14);
        doc.text(`वर्तमान दिशा: ${currentDirection}`, 30, 70);
        
        const guideline = vastuGuidelines[currentDirection];
        doc.text(`वास्तु स्थिति: ${guideline.status}`, 30, 80);
        
        // Add analysis
        doc.setFontSize(16);
        doc.text('विस्तृत विश्लेषण:', 20, 100);
        
        // Split long text into multiple lines
        const splitDetails = doc.splitTextToSize(guideline.details, 170);
        doc.setFontSize(12);
        doc.text(splitDetails, 30, 110);
        
        // Add suggestions title
        doc.setFontSize(16);
        doc.text('वास्तु सुझाव:', 20, 130);
        
        // Get suggestions based on direction
        const suggestionHTML = getVastuSuggestions(currentDirection);
        
        // Convert HTML to plain text
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = suggestionHTML;
        const suggestions = tempDiv.textContent.split('\n').filter(line => line.trim() !== '');
        
        // Add suggestions as bullet points
        doc.setFontSize(12);
        let yPos = 140;
        suggestions.forEach(suggestion => {
            const trimmedSuggestion = suggestion.trim();
            if (trimmedSuggestion) {
                doc.text(`• ${trimmedSuggestion}`, 30, yPos);
                yPos += 10;
            }
        });
        
        // Add footer
        doc.setFontSize(10);
        doc.text('वास्तु कंपास ऐप द्वारा निर्मित', 105, 280, { align: 'center' });
        
        // Save PDF
        doc.save('vastu-compass-report.pdf');
    }
    
    // Fallback for devices without orientation support
    if (!window.DeviceOrientationEvent) {
        alert('आपका डिवाइस कंपास का समर्थन नहीं करता है। कृपया अन्य डिवाइस का उपयोग करें।');
        startBtn.disabled = true;
    }
});