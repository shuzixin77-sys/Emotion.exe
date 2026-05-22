/**
 * ====================================================================
 * 【情感数字化动画网站 - 弹幕控流狂飙与永久记忆版 v14.6】
 * 架构状态：🌟 弹幕流速整体加快 / 3轨纵向分流+防撞升级 / 离线持久化数据记忆 / 10秒长留存归档
 * ====================================================================
 */

// 🌟🌟🌟【顶部直观控制调校中心】🌟🌟🌟
let btnMsg_X = 0.30;   
let btnMsg_Y = 0.60;   
let btnMsg_W = 0.40;   
let btnMsg_H = 0.35;   

const DIGITAL_ROMANCE_ASSETS = {
    START_VIDEO: 'assets/start_animation.mp4', 
    START_BG_IMAGE: 'assets/1.png', 
    DESKTOP_BG_IMAGE: 'assets/desktop/desktop_bg.png',
    CUSTOM_CURSOR: 'assets/custom_cursor.png',
    
    BUBBLE_1: 'assets/desktop/bubble1.png',
    BUBBLE_2: 'assets/desktop/bubble2.png',
    BUBBLE_3: 'assets/desktop/bubble3.png',
    BUBBLE_4: 'assets/desktop/bubble4.png',
    BUBBLE_5: 'assets/desktop/bubble5.png',
    BUBBLE_6: 'assets/desktop/bubble6.png',

    BTN_LEFT: 'assets/desktop/btn_left.png',
    BTN_RIGHT: 'assets/desktop/btn_right.png',
    
    EXPLAIN_VIDEO: 'assets/explain_video.mp4',
    END_VIDEO: 'assets/end_page/end_animation.mp4',

    MESSAGE_BG: 'assets/message_corner/message_bg.jpg',
    BTN_MESSAGE: 'assets/message_corner/btn_message.png'
};

// ====================================================================
// 【系统全局核心变量】
// ====================================================================
let startVideo;
let startBgImg;
let desktopBgImg; 
let customCursorImg;
let btnLeftImg, btnRightImg; 
let messageBgImg = null;
let btnMessageImg = null; 

const STATE_GUIDE = 0;      
const STATE_VIDEO = 1;      
const STATE_FADE = 2;       
const STATE_START_PAGE = 3; 
const STATE_EXPLAIN = 4;      
const STATE_EXPLAIN_END = 5;  
const STATE_DESKTOP = 6;    
const STATE_INTER_TRANS = 10; 
const STATE_INTER_SCENE = 11; 
const STATE_ADDON_END = 20;   
const STATE_LOOP_WAIT = 40;   
const STATE_MESSAGE_CORNER = 50; 

let currentState = STATE_GUIDE; 

const VIDEO_DURATION = 6000; 
const FADE_DURATION = 1500;  
let timelineStartTime = 0;   

let loopStateStartTime = 0;
const LOOP_WAIT_DURATION = 10000; 

let isStartBgLoaded = false;
let isDesktopBgLoaded = false;
let isCursorLoaded = false;
let isAddonBtnsLoaded = false; 

let bubbles = []; 
let isBubblesLoaded = false;

let messageInputField = null;
let messageSubmitButton = null;
let isInputDomCreated = false;

// 🌟【滚动留言持久化数据池】
let messagesPool = [];
let scrollingTexts = []; 
let currentTrackAssign = 0; 

let romanceTransPlayer = null;
let romanceScenePlayer = null;
let romanceExplainPlayer = null; 
let romanceEndPlayer = null;     
let isPlayersInitialized = false;

/**
 * 1. 核心轻量化预加载生命周期
 */
function preload() {
    // 💡 离线记忆自动装载
    let localData = localStorage.getItem('Y2K_ROMANCE_MESSAGES');
    if (localData) {
        messagesPool = JSON.parse(localData);
    } else {
        messagesPool = [
            "✨ 欢迎来到数字浪漫避难所...",
            "💾 匿名意识切片 #0921 已收容。",
            "🌸 昨夜我梦到了电子蝴蝶在数据海中振翅。",
            "⏳ 情感正在按 1.25x 的速率流逝..."
        ];
        localStorage.setItem('Y2K_ROMANCE_MESSAGES', JSON.stringify(messagesPool));
    }

    startBgImg = loadImage(DIGITAL_ROMANCE_ASSETS.START_BG_IMAGE, () => { isStartBgLoaded = true; });
    desktopBgImg = loadImage(DIGITAL_ROMANCE_ASSETS.DESKTOP_BG_IMAGE, () => { isDesktopBgLoaded = true; });
    customCursorImg = loadImage(DIGITAL_ROMANCE_ASSETS.CUSTOM_CURSOR, () => { isCursorLoaded = true; });

    btnLeftImg = loadImage(DIGITAL_ROMANCE_ASSETS.BTN_LEFT, () => {
        btnRightImg = loadImage(DIGITAL_ROMANCE_ASSETS.BTN_RIGHT, () => { isAddonBtnsLoaded = true; });
    });

    let bubblePaths = [
        DIGITAL_ROMANCE_ASSETS.BUBBLE_1, DIGITAL_ROMANCE_ASSETS.BUBBLE_2,
        DIGITAL_ROMANCE_ASSETS.BUBBLE_3, DIGITAL_ROMANCE_ASSETS.BUBBLE_4,
        DIGITAL_ROMANCE_ASSETS.BUBBLE_5, DIGITAL_ROMANCE_ASSETS.BUBBLE_6
    ];
    
    let preciseCoordinates = [
        { x: 0.520, y: 0.530 }, { x: 0.4880, y: 0.530 }, { x: 0.470, y: 0.525 },   
        { x: 0.500, y: 0.500 }, { x: 0.500, y: 0.520 }, { x: 0.5070, y: 0.530 }    
    ];
    
    let loadedCount = 0;
    for (let i = 0; i < 6; i++) {
        bubbles[i] = {
            img: loadImage(bubblePaths[i], 
                () => { loadedCount++; if (loadedCount === 6) isBubblesLoaded = true; }, 
                () => { loadedCount++; if (loadedCount === 6) isBubblesLoaded = true; }
            ),
            relX: preciseCoordinates[i].x, 
            relY: preciseCoordinates[i].y
        };
    }
}

function setup() {
    createCanvas(windowWidth, windowHeight);
    startVideo = createVideo([DIGITAL_ROMANCE_ASSETS.START_VIDEO]);
    startVideo.hide(); 
    noCursor();
    
    romanceTransPlayer = createVideo([]); romanceTransPlayer.hide();
    romanceScenePlayer = createVideo([]); romanceScenePlayer.hide();
    romanceExplainPlayer = createVideo([DIGITAL_ROMANCE_ASSETS.EXPLAIN_VIDEO]); romanceExplainPlayer.hide();
    romanceEndPlayer = createVideo([DIGITAL_ROMANCE_ASSETS.END_VIDEO]); romanceEndPlayer.hide();
    
    isPlayersInitialized = true;
}

function draw() {
    background(255); 

    let videoDims = (startVideo && startVideo.elt.videoWidth > 0) ? calculateAspectRatioFit(startVideo.elt.videoWidth, startVideo.elt.videoHeight, windowWidth, windowHeight) : { x: 0, y: 0, w: windowWidth, h: windowHeight };
    let startBgDims = (isStartBgLoaded && startBgImg) ? calculateAspectRatioFit(startBgImg.width, startBgImg.height, windowWidth, windowHeight) : { x: 0, y: 0, w: windowWidth, h: windowHeight };
    let desktopDims = (isDesktopBgLoaded && desktopBgImg) ? calculateAspectRatioFit(desktopBgImg.width, desktopBgImg.height, windowWidth, windowHeight) : { x: 0, y: 0, w: windowWidth, h: windowHeight };

    switch (currentState) {
        case STATE_GUIDE: renderInteractionGuide(); break;
        case STATE_VIDEO:
            let vTime = millis() - timelineStartTime;
            if (vTime <= VIDEO_DURATION) image(startVideo, videoDims.x, videoDims.y, videoDims.w, videoDims.h);
            else currentState = STATE_FADE; 
            break;
        case STATE_FADE:
            let fTime = millis() - timelineStartTime - VIDEO_DURATION;
            if (fTime <= FADE_DURATION) {
                renderStartBackground(startBgDims); 
                tint(255, map(fTime, 0, FADE_DURATION, 255, 0));
                image(startVideo, videoDims.x, videoDims.y, videoDims.w, videoDims.h);
                noTint(); 
            } else currentState = STATE_START_PAGE; 
            break;
        case STATE_START_PAGE: renderStartBackground(startBgDims); break;
        case STATE_EXPLAIN:
        case STATE_EXPLAIN_END:
            background(255); 
            if (romanceExplainPlayer) {
                let vW = romanceExplainPlayer.elt.videoWidth > 0 ? romanceExplainPlayer.elt.videoWidth : 1920;
                let vH = romanceExplainPlayer.elt.videoHeight > 0 ? romanceExplainPlayer.elt.videoHeight : 1080;
                let dims = calculateAspectRatioFit(vW, vH, windowWidth, windowHeight);
                image(romanceExplainPlayer, dims.x, dims.y, dims.w, dims.h);
                if (currentState === STATE_EXPLAIN_END) {
                    push(); fill(180, 100, 140, 180); textSize(18); textAlign(CENTER, CENTER);
                    text("— 点击任意处 进入梦幻空间 —", width / 2, height * 0.9); pop();
                }
            }
            break;
        case STATE_DESKTOP:
            renderDesktopBackground(desktopDims);
            renderFloatingBubbles(desktopDims);
            renderAddonNavigationButtons(desktopDims); 
            break;
        case STATE_INTER_TRANS:
            if (romanceTransPlayer) {
                background(255);
                let vW = romanceTransPlayer.elt.videoWidth > 0 ? romanceTransPlayer.elt.videoWidth : 1920;
                let vH = romanceTransPlayer.elt.videoHeight > 0 ? romanceTransPlayer.elt.videoHeight : 1080;
                let dims = calculateAspectRatioFit(vW, vH, windowWidth, windowHeight);
                image(romanceTransPlayer, dims.x, dims.y, dims.w, dims.h);
            }
            break;
        case STATE_INTER_SCENE:
            if (romanceScenePlayer) {
                background(255); 
                let vW = romanceScenePlayer.elt.videoWidth > 0 ? romanceScenePlayer.elt.videoWidth : 1920;
                let vH = romanceScenePlayer.elt.videoHeight > 0 ? romanceScenePlayer.elt.videoHeight : 1080;
                let dims = calculateAspectRatioFit(vW, vH, windowWidth, windowHeight);
                image(romanceScenePlayer, dims.x, dims.y, dims.w, dims.h);
            }
            break;
        case STATE_ADDON_END:
        case STATE_LOOP_WAIT:
            background(255); 
            if (romanceEndPlayer) {
                let eW = romanceEndPlayer.elt.videoWidth > 0 ? romanceEndPlayer.elt.videoWidth : 1920;
                let eH = romanceEndPlayer.elt.videoHeight > 0 ? romanceEndPlayer.elt.videoHeight : 1080;
                let dims = calculateAspectRatioFit(eW, eH, windowWidth, windowHeight);
                image(romanceEndPlayer, dims.x, dims.y, dims.w, dims.h);
            }
            if (currentState === STATE_LOOP_WAIT) {
                let buttonWaveY = sin(millis() * 0.0015) * 10;
                if (btnMessageImg) {
                    push();
                    image(btnMessageImg, windowWidth * btnMsg_X, (windowHeight * btnMsg_Y) + buttonWaveY, windowWidth * btnMsg_W, windowHeight * btnMsg_H);
                    pop();
                }
                if (millis() - loopStateStartTime >= LOOP_WAIT_DURATION) executeCompleteResetToOrigin();
            }
            break;
        case STATE_MESSAGE_CORNER:
            background(255); 
            if (messageBgImg) {
                let dims = calculateAspectRatioFit(messageBgImg.width, messageBgImg.height, windowWidth, windowHeight);
                image(messageBgImg, dims.x, dims.y, dims.w, dims.h);
                renderWhiteBlockScrollingTexts(dims);
                updateMessageCornerDOMPosition(dims);
            }
            break;
    }
    renderMasterCursor();
}

/**
 * 🌟 核心调校升级：多物理轨道 + 安全防尾追防撞间距算法 + 速度狂飙
 */
function renderWhiteBlockScrollingTexts(dims) {
    let blockX = dims.x + dims.w * 0.23;
    let blockY = dims.y + dims.h * 0.17;
    let blockW = dims.w * 0.54;
    let blockH = dims.h * 0.22;

    push();
    drawingContext.save(); 
    drawingContext.beginPath(); 
    drawingContext.rect(blockX, blockY, blockW, blockH);
    drawingContext.clip();

    textFont('Y2KCustomFont');
    textSize(dims.w * 0.016); 
    textStyle(NORMAL); 
    textAlign(LEFT, CENTER);

    // 1. 动态控流补给：当屏幕上字少于 4 条，且拉开安全距离时，才塞入新文字
    if (scrollingTexts.length < 4 && messagesPool.length > 0) {
        let maxRightX = blockX + blockW;
        for (let st of scrollingTexts) {
            let fullWidth = textWidth(st.txt);
            if (st.x + fullWidth > maxRightX) {
                maxRightX = st.x + fullWidth;
            }
        }

        // 🌟 错落算法加固：由于速度加快，我们将安全出生车距加大到 250~350 像素，确保长句子也不会相撞
        let safeInitialX = maxRightX + random(250, 350);

        // 🌟 严格执行 3 轨道轮转制，绝对不让前后两条字呆在同一高度
        let trackIndex = currentTrackAssign % 3;
        currentTrackAssign++; 
        
        let trackHeights = [0.24, 0.52, 0.80]; 
        let targetY = blockY + blockH * trackHeights[trackIndex];

        let randomIndex = floor(random(messagesPool.length));
        let textStr = messagesPool[randomIndex];

        scrollingTexts.push({
            txt: textStr,
            x: safeInitialX,
            y: targetY,
            // 🌟 速度飙升点：基础流速从原本的 1.6~2.2 调高至 3.0~4.2，让运动看起来更加利落飒爽
            spd: random(3.0, 4.2) * (dims.w / 1920) 
        });
    }

    // 2. 动效渲染驱动
    for (let i = scrollingTexts.length - 1; i >= 0; i--) {
        let st = scrollingTexts[i];
        fill(180, 100, 140, 230);
        text(st.txt, st.x, st.y);
        
        st.x -= st.spd; // 驱动向左徐徐飘移
        
        if (st.x + textWidth(st.txt) < blockX) {
            scrollingTexts.splice(i, 1);
        }
    }

    drawingContext.restore(); 
    pop();
}

function createMessageCornerDOM() {
    if (isInputDomCreated) return;

    messageInputField = createInput('');
    messageInputField.attribute('placeholder', '在此输入你想留下的数字意识切片...');
    
    messageInputField.style('background', 'rgba(255, 255, 255, 0.4)'); 
    messageInputField.style('border', '1px dashed rgba(180, 100, 140, 0.6)'); 
    messageInputField.style('border-radius', '4px'); 
    messageInputField.style('outline', 'none');
    messageInputField.style('font-size', '18px');
    messageInputField.style('color', '#a3507a');
    messageInputField.style('text-align', 'center');
    messageInputField.style('font-family', "'Y2KCustomFont', sans-serif");
    messageInputField.style('z-index', '9999'); 
    
    messageSubmitButton = createButton('发射意识 ➡️');
    messageSubmitButton.style('background-color', '#b4648c');
    messageSubmitButton.style('color', '#ffffff');
    messageSubmitButton.style('border', 'none');
    messageSubmitButton.style('border-radius', '20px');
    messageSubmitButton.style('font-size', '14px');
    messageSubmitButton.style('cursor', 'pointer');
    messageSubmitButton.style('box-shadow', '0px 4px 10px rgba(180, 100, 140, 0.3)');
    messageSubmitButton.style('font-family', "'Y2KCustomFont', sans-serif");
    messageSubmitButton.style('z-index', '9999');

    messageSubmitButton.mousePressed(() => {
        let textVal = messageInputField.value();
        if (textVal.trim() !== "") {
            let personalizedText = "💖 自主意识: " + textVal;
            messagesPool.push(personalizedText);

            // 🌟 离线同步永久存储：发射瞬间焊死进硬盘
            localStorage.setItem('Y2K_ROMANCE_MESSAGES', JSON.stringify(messagesPool));

            if (messageBgImg) {
                let dims = calculateAspectRatioFit(messageBgImg.width, messageBgImg.height, windowWidth, windowHeight);
                let blockX = dims.x + dims.w * 0.23;
                let blockW = dims.w * 0.54;
                let blockY = dims.y + dims.h * 0.17;
                let blockH = dims.h * 0.22;

                let farthestX = blockX + blockW;
                for (let st of scrollingTexts) {
                    if (st.x + textWidth(st.txt) > farthestX) {
                        farthestX = st.x + textWidth(st.txt);
                    }
                }

                scrollingTexts.push({
                    txt: personalizedText,
                    // 🌟 配合全域飙速，新发出的留言以更快的冲刺速度（5.5）从最末尾切入，体验感拉满
                    x: farthestX + 200, 
                    y: blockY + blockH * 0.52, 
                    spd: 5.5 * (dims.w / 1920) 
                });
            }

            messageInputField.value('');
            setTimeout(() => { if (currentState === STATE_MESSAGE_CORNER) executeCompleteResetToOrigin(); }, 15000); 
        }
    });
    isInputDomCreated = true;
}

function updateMessageCornerDOMPosition(dims) {
    if (!isInputDomCreated || !messageInputField || !messageSubmitButton) return;
    messageInputField.position(dims.x + dims.w * 0.305, dims.y + dims.h * 0.768);
    messageInputField.size(dims.w * 0.39, dims.h * 0.05);
    messageSubmitButton.position(dims.x + dims.w * 0.43, dims.y + dims.h * 0.85);
    messageSubmitButton.size(dims.w * 0.14, dims.h * 0.045);
}

function destroyMessageCornerDOM() {
    if (messageInputField) { messageInputField.remove(); messageInputField = null; }
    if (messageSubmitButton) { messageSubmitButton.remove(); messageSubmitButton = null; }
    isInputDomCreated = false;
}

function getInteractionVideoPaths(index) {
    let paths = { trans: "", scene: "" }; let cacheSeed = "?t=" + millis(); 
    switch(index) {
        case 0: paths.trans = 'assets/interaction/transition/butterfly03.mp4'+cacheSeed; paths.scene = 'assets/interaction/scene/01Soft_Loading.mp4'+cacheSeed; break;
        case 1: paths.trans = 'assets/interaction/transition/mouse04.mp4'+cacheSeed; paths.scene = 'assets/interaction/scene/04Happiness_Popup.mp4'+cacheSeed; break;
        case 2: paths.trans = 'assets/interaction/transition/horse02.mp4'+cacheSeed; paths.scene = 'assets/interaction/scene/02Childhood_Buffer.mp4'+cacheSeed; break;
        case 3: paths.trans = 'assets/interaction/transition/cat05.mp4'+cacheSeed; paths.scene = 'assets/interaction/scene/05Weather_Error.mp4'+cacheSeed; break;
        case 4: paths.trans = 'assets/interaction/transition/elephant01.mp4'+cacheSeed; paths.scene = 'assets/interaction/scene/03Spring_Runtime.mp4'+cacheSeed; break;
        case 5: paths.trans = 'assets/interaction/transition/bunny06.mp4'+cacheSeed; paths.scene = 'assets/interaction/scene/06Low_Battery.mp4'+cacheSeed; break;
    }
    return paths;
}

function executeMediaInteraction(index) {
    if (!isPlayersInitialized) return; let videoPaths = getInteractionVideoPaths(index);
    romanceScenePlayer.stop(); romanceScenePlayer.elt.src = videoPaths.scene; romanceScenePlayer.elt.load(); 
    romanceTransPlayer.stop(); romanceTransPlayer.elt.src = videoPaths.trans; romanceTransPlayer.elt.load(); 
    currentState = STATE_INTER_TRANS; romanceTransPlayer.play(); romanceTransPlayer.volume(1.0);
    romanceTransPlayer.onended(() => {
        romanceTransPlayer.stop(); currentState = STATE_INTER_SCENE;
        romanceScenePlayer.play(); romanceScenePlayer.volume(1.0);
        romanceScenePlayer.onended(() => { romanceScenePlayer.stop(); currentState = STATE_DESKTOP; });
    });
}

function renderAddonNavigationButtons(dims) {
    if (!isAddonBtnsLoaded || !btnLeftImg || !btnRightImg) return;
    push(); image(btnLeftImg, dims.x, dims.y, dims.w, dims.h); image(btnRightImg, dims.x, dims.y, dims.w, dims.h); pop();
}

function renderFloatingBubbles(dims) {
    if (!isBubblesLoaded) return; 
    for (let i = 0; i < bubbles.length; i++) {
        let b = bubbles[i]; if (!b.img || b.img.width === 0) continue; 
        let scaleFactor = dims.w / 1920;
        image(b.img, (dims.x + dims.w * b.relX) - (b.img.width * scaleFactor) / 2, ((dims.y + dims.h * b.relY) + sin(i * 500 + millis() * 0.001) * (15 * scaleFactor)) - (b.img.height * scaleFactor) / 2, b.img.width * scaleFactor, b.img.height * scaleFactor);
    }
}

function executeCompleteResetToOrigin() {
    destroyMessageCornerDOM();
    if (startVideo) startVideo.stop(); if (romanceExplainPlayer) romanceExplainPlayer.stop(); if (romanceEndPlayer) romanceEndPlayer.stop();
    messageBgImg = null; btnMessageImg = null;
    if (startVideo) { currentState = STATE_VIDEO; timelineStartTime = millis(); startVideo.play(); startVideo.volume(1.0); }
}

function calculateAspectRatioFit(srcWidth, srcHeight, maxWidth, maxHeight) {
    let ratio = Math.min(maxWidth / srcWidth, maxHeight / srcHeight);
    return { x: (maxWidth - srcWidth * ratio) / 2, y: (maxHeight - srcHeight * ratio) / 2, w: srcWidth * ratio, h: srcHeight * ratio };
}

function renderStartBackground(dims) { if (isStartBgLoaded && startBgImg) image(startBgImg, dims.x, dims.y, dims.w, dims.h); }
function renderDesktopBackground(dims) { if (isDesktopBgLoaded && desktopBgImg) image(desktopBgImg, dims.x, dims.y, dims.w, dims.h); }
function renderMasterCursor() { if (isCursorLoaded && customCursorImg) image(customCursorImg, mouseX - customCursorImg.width / 2, mouseY - customCursorImg.height / 2); }
function renderInteractionGuide() { push(); fill(180, 100, 140, 220); textSize(20); textAlign(CENTER, CENTER); text("— 点击任意处 触连数字意识 —", width / 2, height / 2); pop(); }

function mousePressed() {
    if (currentState === STATE_GUIDE) { if (startVideo) { currentState = STATE_VIDEO; timelineStartTime = millis(); startVideo.play(); startVideo.volume(1.0); } } 
    else if (currentState === STATE_START_PAGE) { if (romanceExplainPlayer) { currentState = STATE_EXPLAIN; romanceExplainPlayer.play(); romanceExplainPlayer.volume(1.0); romanceExplainPlayer.onended(() => { currentState = STATE_EXPLAIN_END; }); } }
    else if (currentState === STATE_EXPLAIN_END) { if (romanceExplainPlayer) romanceExplainPlayer.stop(); currentState = STATE_DESKTOP; }
    else if (currentState === STATE_DESKTOP) {
        if (isDesktopBgLoaded && desktopBgImg) {
            let dims = calculateAspectRatioFit(desktopBgImg.width, desktopBgImg.height, windowWidth, windowHeight);
            let pX = mouseX / windowWidth; let pY = mouseY / windowHeight;
            if (isAddonBtnsLoaded && btnLeftImg && btnRightImg) {
                if (pX > 0.0 && pX < 0.22 && pY > 0.35 && pY < 0.65) { if (romanceExplainPlayer) { currentState = STATE_EXPLAIN; romanceExplainPlayer.play(); romanceExplainPlayer.volume(1.0); romanceExplainPlayer.onended(() => { currentState = STATE_DESKTOP; }); } return; }
                if (pX > 0.78 && pX < 1.0 && pY > 0.35 && pY < 0.65) {
                    if (romanceEndPlayer) {
                        romanceEndPlayer.stop(); romanceEndPlayer.elt.muted = true; currentState = STATE_ADDON_END; romanceEndPlayer.play();
                        setTimeout(() => { if (romanceEndPlayer && currentState === STATE_ADDON_END) { romanceEndPlayer.elt.muted = false; romanceEndPlayer.volume(1.0); } }, 50);
                        romanceEndPlayer.onended(() => { currentState = STATE_LOOP_WAIT; loopStateStartTime = millis(); messageBgImg = loadImage(DIGITAL_ROMANCE_ASSETS.MESSAGE_BG); btnMessageImg = loadImage(DIGITAL_ROMANCE_ASSETS.BTN_MESSAGE); });
                    }
                    return; 
                }
            }
            let mx = (mouseX - dims.x) / dims.w; let my = (mouseY - dims.y) / dims.h; let clickedIndex = -1;
            if (mx > 0.22 && mx < 0.40 && my > 0.18 && my < 0.45) clickedIndex = 0; if (mx > 0.22 && mx < 0.40 && my > 0.50 && my < 0.80) clickedIndex = 1; if (mx > 0.43 && mx < 0.58 && my > 0.18 && my < 0.42) clickedIndex = 2; if (mx > 0.43 && mx < 0.58 && my > 0.48 && my < 0.78) clickedIndex = 3; if (mx > 0.62 && mx < 0.82 && my > 0.22 && my < 0.48) clickedIndex = 4; if (mx > 0.62 && mx < 0.82 && my > 0.52 && my < 0.82) clickedIndex = 5; 
            if (clickedIndex !== -1) { executeMediaInteraction(clickedIndex); return; }
        }
    }
    else if (currentState === STATE_LOOP_WAIT) {
        let pX = mouseX / windowWidth; let pY = mouseY / windowHeight;
        if (pX > btnMsg_X && pX < (btnMsg_X + btnMsg_W) && pY > btnMsg_Y && pY < (btnMsg_Y + btnMsg_H)) { currentState = STATE_MESSAGE_CORNER; createMessageCornerDOM(); }
    }
}
function windowResized() { resizeCanvas(windowWidth, windowHeight); }