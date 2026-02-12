document.addEventListener('DOMContentLoaded', () => {
    // --- MÚSICA Y FLORES ---
    const flowerContainer = document.getElementById('falling-flowers-container');
    const flowerTypes = ['🌸', '🌹', '🌺', '🌷', '❤️'];

    function createFlowers() {
        for (let i = 0; i < 30; i++) {
            const flower = document.createElement('span');
            flower.classList.add('flower');
            flower.innerText = flowerTypes[Math.floor(Math.random() * flowerTypes.length)];
            flower.style.left = Math.random() * 100 + 'vw';
            flower.style.animationDuration = Math.random() * 5 + 5 + 's';
            flower.style.fontSize = Math.random() * 20 + 15 + 'px';
            flowerContainer.appendChild(flower);
        }
    }
    createFlowers();

    // --- REFERENCIAS ---
    const startScreen = document.getElementById('start-screen');
    const introScreen = document.getElementById('intro-sequence');
    const mainProposalScreen = document.getElementById('main-proposal');
    const bgMusic = document.getElementById('bgMusic');
    const phrases = document.querySelectorAll('.intro-phrase');
    
    // Elementos de firma y descarga
    const canvas = document.getElementById('signature-pad');
    const ctx = canvas.getContext('2d');
    const clearBtn = document.getElementById('clearSigBtn');
    const finalizeBtn = document.getElementById('finalizeBtn');
    const contractCard = document.getElementById('contract-card'); // La carta a capturar
    const successMessage = document.getElementById('success-message');
    const downloadBtn = document.getElementById('downloadBtn');

    // Variable para guardar la imagen generada
    let contractImageURL = null;

    // --- INICIO ---
    // --- INICIO ---
    startScreen.addEventListener('click', () => {
        // INTENTO DE REPRODUCCIÓN FORZADA
        if (bgMusic) {
            bgMusic.volume = 0.5;
            const playPromise = bgMusic.play();
            
            // Si el navegador devuelve una "Promesa", la gestionamos
            if (playPromise !== undefined) {
                playPromise.then(_ => {
                    console.log("Audio reproduciéndose correctamente");
                })
                .catch(error => {
                    console.log("El navegador bloqueó el audio. Razón:", error);
                    // Si falla, intentamos reproducir de nuevo tras un pequeño delay
                    setTimeout(() => bgMusic.play(), 1000);
                });
            }
        }

        // Animaciones de pantalla (igual que antes)
        startScreen.classList.remove('active-screen');
        introScreen.classList.add('active-screen');
        playIntroSequence();
    });

    function playIntroSequence() {
        const phraseDuration = 3500;
        let totalTime = 0;

        phrases.forEach((phrase, index) => {
            setTimeout(() => { phrase.classList.add('active-phrase'); }, totalTime);
            totalTime += phraseDuration;
            setTimeout(() => { phrase.classList.remove('active-phrase'); }, totalTime - 500);
        });

        setTimeout(() => {
            introScreen.classList.remove('active-screen');
            mainProposalScreen.classList.add('active-screen');
            resizeCanvas(); 
        }, totalTime);
    }

    // --- CANVAS DE FIRMA ---
    let isDrawing = false;
    let hasSigned = false;
    let lastX = 0;
    let lastY = 0;

    function resizeCanvas() {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
        ctx.strokeStyle = "#d63352";
        ctx.lineWidth = 3;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
    }
    window.addEventListener('resize', resizeCanvas);

    function draw(e) {
        if (!isDrawing) return;
        e.preventDefault();
        
        let clientX, clientY;
        if(e.type.includes('touch')) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        } else {
            clientX = e.clientX;
            clientY = e.clientY;
        }

        const rect = canvas.getBoundingClientRect();
        const x = clientX - rect.left;
        const y = clientY - rect.top;

        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(x, y);
        ctx.stroke();
        [lastX, lastY] = [x, y];

        if (!hasSigned) {
            hasSigned = true;
            finalizeBtn.disabled = false;
        }
    }

    // Eventos
    ['mousedown', 'touchstart'].forEach(evt => 
        canvas.addEventListener(evt, (e) => {
            isDrawing = true;
            const rect = canvas.getBoundingClientRect();
            const clientX = evt.includes('touch') ? e.touches[0].clientX : e.clientX;
            const clientY = evt.includes('touch') ? e.touches[0].clientY : e.clientY;
            [lastX, lastY] = [clientX - rect.left, clientY - rect.top];
        })
    );
    
    ['mousemove', 'touchmove'].forEach(evt => canvas.addEventListener(evt, draw));
    ['mouseup', 'mouseout', 'touchend'].forEach(evt => canvas.addEventListener(evt, () => isDrawing = false));

    clearBtn.addEventListener('click', () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        hasSigned = false;
        finalizeBtn.disabled = true;
    });

    // --- SELLAR PROMESA Y GENERAR IMAGEN ---
    finalizeBtn.addEventListener('click', () => {
        if (!hasSigned) return;

        // 1. Ocultar elementos que no queremos que salgan en la foto
        const elementsToHide = document.querySelectorAll('.hide-on-capture');
        elementsToHide.forEach(el => el.style.visibility = 'hidden');

        // 2. Usar html2canvas para tomar la foto de la carta
        html2canvas(contractCard, {
            scale: 2, // Mejor calidad
            backgroundColor: '#fffdf9' // Color de fondo del papel
        }).then(canvasResult => {
            // Guardar la imagen en la variable
            contractImageURL = canvasResult.toDataURL("image/png");

            // 3. Ocultar la carta física y mostrar mensaje de éxito
            contractCard.style.display = 'none';
            successMessage.classList.remove('hidden');

            // Efecto Confeti
            fireConfetti();
        });
    });

    // --- DESCARGAR IMAGEN ---
    downloadBtn.addEventListener('click', () => {
        if (contractImageURL) {
            const link = document.createElement('a');
            link.href = contractImageURL;
            link.download = 'Contrato_San_Valentin_Junni_y_Priscila.png';
            link.click();
        }
    });

    function fireConfetti() {
        const duration = 3000;
        const end = Date.now() + duration;
        
        (function frame() {
            confetti({
                particleCount: 5,
                angle: 60,
                spread: 55,
                origin: { x: 0 },
                colors: ['#ff0000', '#ffaaaa']
            });
            confetti({
                particleCount: 5,
                angle: 120,
                spread: 55,
                origin: { x: 1 },
                colors: ['#ff0000', '#ffaaaa']
            });
            if (Date.now() < end) requestAnimationFrame(frame);
        }());
    }
});