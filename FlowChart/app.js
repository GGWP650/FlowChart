// ==================== КОНФИГУРАЦИЯ ====================
const GRID_SIZE = 20;
const ELEMENT_WIDTH = 120;
const ELEMENT_HEIGHT = 60;
const MIN_TEXT_SIZE = 10;
const MAX_TEXT_SIZE = 20;
const MIN_ZOOM = 0.5;
const MAX_ZOOM = 3;
const ZOOM_STEP = 0.1;

// ==================== КЛАССЫ ====================

class BlockSchemeElement {
    constructor(type, x, y, width = ELEMENT_WIDTH, height = ELEMENT_HEIGHT) {
        this.id = Date.now() + Math.random();
        this.type = type;
        this.x = Math.round(x / GRID_SIZE) * GRID_SIZE;
        this.y = Math.round(y / GRID_SIZE) * GRID_SIZE;
        this.width = Math.round(width / GRID_SIZE) * GRID_SIZE || ELEMENT_WIDTH;
        this.height = Math.round(height / GRID_SIZE) * GRID_SIZE || ELEMENT_HEIGHT;
        this.text = this.getDefaultText(type);
        this.fontSize = 14;
        this.selected = false;
    }

    getDefaultText(type) {
        const defaults = {
            'block': 'Блок',
            'condition': 'Условие?',
            'start-end': 'Начало',
            'process': 'Процесс',
            'io': 'Ввод/Вывод',
            'loop': 'for (i=0; i<n; i++)',
            'reference': 'Ссылка'
        };
        return defaults[type] || 'Элемент';
    }

    draw(ctx, isSelected = false, zoom = 1) {
        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = isSelected ? '#4CAF50' : '#333333';
        ctx.lineWidth = isSelected ? 3 : 2;
        ctx.font = `${this.fontSize * zoom}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        switch (this.type) {
            case 'block':
                this.drawRectangle(ctx);
                break;
            case 'condition':
                this.drawDiamond(ctx);
                break;
            case 'start-end':
                this.drawRoundedRectangle(ctx);
                break;
            case 'process':
                this.drawRectangle(ctx);
                break;
            case 'io':
                this.drawParallelogram(ctx);
                break;
            case 'loop':
                this.drawRectangle(ctx);
                break;
            case 'reference':
                this.drawCircle(ctx);
                break;
            default:
                this.drawRectangle(ctx);
        }

        ctx.fillStyle = '#000000';
        this.drawText(ctx, zoom);

        if (isSelected) {
            this.drawResizeHandles(ctx, zoom);
            this.drawConnectionPoints(ctx, zoom);
        }
    }

    drawRectangle(ctx) {
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.strokeRect(this.x, this.y, this.width, this.height);
    }

    drawRoundedRectangle(ctx) {
        const radius = 15;
        ctx.beginPath();
        ctx.moveTo(this.x + radius, this.y);
        ctx.lineTo(this.x + this.width - radius, this.y);
        ctx.arcTo(this.x + this.width, this.y, this.x + this.width, this.y + radius, radius);
        ctx.lineTo(this.x + this.width, this.y + this.height - radius);
        ctx.arcTo(this.x + this.width, this.y + this.height, this.x + this.width - radius, this.y + this.height, radius);
        ctx.lineTo(this.x + radius, this.y + this.height);
        ctx.arcTo(this.x, this.y + this.height, this.x, this.y + this.height - radius, radius);
        ctx.lineTo(this.x, this.y + radius);
        ctx.arcTo(this.x, this.y, this.x + radius, this.y, radius);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    drawDiamond(ctx) {
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;
        ctx.beginPath();
        ctx.moveTo(centerX, this.y);
        ctx.lineTo(this.x + this.width, centerY);
        ctx.lineTo(centerX, this.y + this.height);
        ctx.lineTo(this.x, centerY);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    drawParallelogram(ctx) {
        const skew = 15;
        ctx.beginPath();
        ctx.moveTo(this.x + skew, this.y);
        ctx.lineTo(this.x + this.width, this.y);
        ctx.lineTo(this.x + this.width - skew, this.y + this.height);
        ctx.lineTo(this.x, this.y + this.height);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
    }

    drawCircle(ctx) {
        const radius = Math.min(this.width, this.height) / 2;
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
    }

    drawText(ctx, zoom = 1) {
        const maxWidth = this.width - 10;
        const words = this.text.split(' ');
        let lines = [];
        let currentLine = '';

        for (let word of words) {
            const testLine = currentLine ? currentLine + ' ' + word : word;
            const metrics = ctx.measureText(testLine);
            if (metrics.width > maxWidth && currentLine) {
                lines.push(currentLine);
                currentLine = word;
            } else {
                currentLine = testLine;
            }
        }
        if (currentLine) lines.push(currentLine);

        const lineHeight = (this.fontSize + 4) * zoom;
        const totalHeight = lines.length * lineHeight;
        const startY = this.y + this.height / 2 - totalHeight / 2 + (this.fontSize / 2) * zoom;

        lines.forEach((line, index) => {
            ctx.fillText(line, this.x + this.width / 2, startY + index * lineHeight);
        });
    }

    drawConnectionPoints(ctx, zoom = 1) {
        const points = this.getConnectionPoints();
        const radius = 5 * zoom;
        
        points.forEach(point => {
            ctx.beginPath();
            ctx.arc(point.x, point.y, radius, 0, Math.PI * 2);
            
            // Внешний круг (рамка)
            ctx.strokeStyle = '#4CAF50'; // Зеленый
            ctx.lineWidth = 2 * zoom;
            ctx.stroke();
            
            // Внутренний круг (заливка)
            ctx.fillStyle = '#ffffff'; // Белый
            ctx.fill();
        });
    }

    drawResizeHandles(ctx, zoom = 1) {
        const size = 8 * zoom;
        const handles = [
            { x: this.x + this.width / 2, y: this.y, side: 'n' }, // Верх
            { x: this.x + this.width, y: this.y + this.height / 2, side: 'e' }, // Право
            { x: this.x + this.width / 2, y: this.y + this.height, side: 's' }, // Низ
            { x: this.x, y: this.y + this.height / 2, side: 'w' } // Лево
        ];

        ctx.fillStyle = '#FF9800';
        handles.forEach(handle => {
            ctx.fillRect(handle.x - size / 2, handle.y - size / 2, size, size);
        });
    }

    getConnectionPoints() {
        const points = [];
        const centerX = this.x + this.width / 2;
        const centerY = this.y + this.height / 2;
        const offset = 10; // Смещение точек связи

        points.push({ x: centerX, y: this.y - offset, side: 'top' });
        points.push({ x: centerX, y: this.y + this.height + offset, side: 'bottom' });
        points.push({ x: this.x - offset, y: centerY, side: 'left' });
        points.push({ x: this.x + this.width + offset, y: centerY, side: 'right' });

        return points;
    }

    contains(x, y) {
        if (this.type === 'reference') {
            const radius = Math.min(this.width, this.height) / 2;
            const centerX = this.x + this.width / 2;
            const centerY = this.y + this.height / 2;
            const distance = Math.sqrt((x - centerX) ** 2 + (y - centerY) ** 2);
            return distance <= radius;
        }

        return x >= this.x && x <= this.x + this.width &&
               y >= this.y && y <= this.y + this.height;
    }

    getResizeHandleAtPoint(x, y, threshold = 10) {
        const handles = [
            { x: this.x + this.width / 2, y: this.y, side: 'n' }, // Верх
            { x: this.x + this.width, y: this.y + this.height / 2, side: 'e' }, // Право
            { x: this.x + this.width / 2, y: this.y + this.height, side: 's' }, // Низ
            { x: this.x, y: this.y + this.height / 2, side: 'w' } // Лево
        ];

        for (let handle of handles) {
            const distance = Math.sqrt((x - handle.x) ** 2 + (y - handle.y) ** 2);
            if (distance <= threshold) {
                return handle.side;
            }
        }
        return null;
    }

    getPointAt(x, y, threshold = 10) {
        // 1. Проверяем точки связи
        const connectionPoints = this.getConnectionPoints();
        for (let point of connectionPoints) {
            const distance = Math.sqrt((x - point.x) ** 2 + (y - point.y) ** 2);
            if (distance <= threshold) {
                return { type: 'connection', point: point };
            }
        }

        // 2. Проверяем ручки изменения размера
        const resizeSide = this.getResizeHandleAtPoint(x, y, threshold);
        if (resizeSide) {
            return { type: 'resize', side: resizeSide };
        }

        // 3. Проверяем сам элемент
        if (this.contains(x, y)) {
            return { type: 'element' };
        }

        return { type: 'none' };
    }

    resize(side, deltaX, deltaY) {
        const minWidth = 60;
        const minHeight = 40;

        switch (side) {
            case 'n':
                // Изменение размера по сетке
                const newY_n = this.y + deltaY;
                const newHeight_n = this.height - deltaY;
                if (newHeight_n >= minHeight) {
                    this.y = Math.round(newY_n / GRID_SIZE) * GRID_SIZE;
                    this.height = Math.max(minHeight, Math.round(newHeight_n / GRID_SIZE) * GRID_SIZE);
                }
                break;
            case 'e':
                // Изменение размера по сетке
                const newWidth_e = this.width + deltaX;
                this.width = Math.max(minWidth, Math.round(newWidth_e / GRID_SIZE) * GRID_SIZE);
                break;
            case 's':
                // Изменение размера по сетке
                const newHeight_s = this.height + deltaY;
                this.height = Math.max(minHeight, Math.round(newHeight_s / GRID_SIZE) * GRID_SIZE);
                break;
            case 'w':
                // Изменение размера по сетке
                const newX_w = this.x + deltaX;
                const newWidth_w = this.width - deltaX;
                if (newWidth_w >= minWidth) {
                    this.x = Math.round(newX_w / GRID_SIZE) * GRID_SIZE;
                    this.width = Math.max(minWidth, Math.round(newWidth_w / GRID_SIZE) * GRID_SIZE);
                }
                break;
        }
    }

    increaseTextSize() {
        if (this.fontSize < MAX_TEXT_SIZE) {
            this.fontSize += 1;
        }
    }

    decreaseTextSize() {
        if (this.fontSize > MIN_TEXT_SIZE) {
            this.fontSize -= 1;
        }
    }

    toJSON() {
        return {
            id: this.id,
            type: this.type,
            x: this.x,
            y: this.y,
            width: this.width,
            height: this.height,
            text: this.text,
            fontSize: this.fontSize
        };
    }

    static fromJSON(data) {
        const element = new BlockSchemeElement(data.type, data.x, data.y, data.width, data.height);
        element.id = data.id;
        element.text = data.text;
        element.fontSize = data.fontSize;
        return element;
    }
}

class Connection {
    constructor(fromId, toId, fromPoint = 'bottom', toPoint = 'top') {
        this.id = Date.now() + Math.random();
        this.fromId = fromId;
        this.toId = toId;
        this.fromPoint = fromPoint;
        this.toPoint = toPoint;
        this.waypoints = []; // Точки излома траектории
    }

    draw(ctx, fromElement, toElement, zoom = 1) {
        if (!fromElement || !toElement) return;

        const fromPos = this.getPointPosition(fromElement, this.fromPoint);
        const toPos = this.getPointPosition(toElement, this.toPoint);

        ctx.strokeStyle = '#333333';
        ctx.lineWidth = 2 * zoom;
        ctx.beginPath();
        ctx.moveTo(fromPos.x, fromPos.y);

        // Рисуем путь через waypoints
        if (this.waypoints.length > 0) {
            this.waypoints.forEach(point => {
                ctx.lineTo(point.x, point.y);
            });
        }

        ctx.lineTo(toPos.x, toPos.y);
        ctx.stroke();

        // Рисуем стрелку
        const lastPoint = this.waypoints.length > 0 ? 
            this.waypoints[this.waypoints.length - 1] : fromPos;
        this.drawArrow(ctx, toPos.x, toPos.y, 
            this.getArrowAngle(lastPoint, toPos), zoom);
    }

    getPointPosition(element, side) {
        const centerX = element.x + element.width / 2;
        const centerY = element.y + element.height / 2;

        switch (side) {
            case 'top':
                return { x: centerX, y: element.y };
            case 'bottom':
                return { x: centerX, y: element.y + element.height };
            case 'left':
                return { x: element.x, y: centerY };
            case 'right':
                return { x: element.x + element.width, y: centerY };
            default:
                return { x: centerX, y: centerY };
        }
    }

    getArrowAngle(from, to) {
        return Math.atan2(to.y - from.y, to.x - from.x);
    }

    drawArrow(ctx, x, y, angle, zoom = 1) {
        const arrowSize = 10 * zoom;
        ctx.fillStyle = '#333333';
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x - arrowSize * Math.cos(angle - Math.PI / 6), 
                   y - arrowSize * Math.sin(angle - Math.PI / 6));
        ctx.lineTo(x - arrowSize * Math.cos(angle + Math.PI / 6), 
                   y - arrowSize * Math.sin(angle + Math.PI / 6));
        ctx.closePath();
        ctx.fill();
    }

    isNearPoint(x, y, threshold = 10) {
        if (this.waypoints.length > 0) {
            for (let point of this.waypoints) {
                const distance = Math.sqrt((x - point.x) ** 2 + (y - point.y) ** 2);
                if (distance <= threshold) {
                    return true;
                }
            }
        }
        return false;
    }

    toJSON() {
        return {
            id: this.id,
            fromId: this.fromId,
            toId: this.toId,
            fromPoint: this.fromPoint,
            toPoint: this.toPoint,
            waypoints: this.waypoints
        };
    }

    static fromJSON(data) {
        const conn = new Connection(data.fromId, data.toId, data.fromPoint, data.toPoint);
        conn.id = data.id;
        conn.waypoints = data.waypoints || [];
        return conn;
    }
}

// ==================== ГЛАВНОЕ ПРИЛОЖЕНИЕ ====================

class BlockSchemeEditor {
    constructor() {
        this.canvas = document.getElementById('canvas');
        this.ctx = this.canvas.getContext('2d');
        this.elements = [];
        this.connections = [];
        this.selectedElement = null;
        this.selectedConnection = null;
        this.isDragging = false;
        this.isResizing = false;
        this.isConnecting = false;
        this.isPanning = false;
        this.isEditingConnection = false;
        this.dragStartX = 0;
        this.dragStartY = 0;
        this.panStartX = 0;
        this.panStartY = 0;
        this.panOffsetX = 0;
        this.panOffsetY = 0;
        this.connectingFrom = null;
        this.connectingFromPoint = null;
        this.resizingSide = null;
        this.editingConnectionWaypoints = [];
        
        // Масштабирование
        this.zoom = 1;
        this.canvasWidth = 1200;
        this.canvasHeight = 800;

        this.setupCanvas();
        this.setupEventListeners();
        this.setupCanvasSettings();
        this.draw();
    }

    setupCanvas() {
        const rect = this.canvas.parentElement.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
        window.addEventListener('resize', () => this.handleResize());
    }

    setupCanvasSettings() {
        const settingsPanel = document.querySelector('.canvas-settings');
        
        const widthInput = document.createElement('input');
        widthInput.type = 'number';
        widthInput.value = this.canvasWidth;
        widthInput.min = '400';
        widthInput.max = '4000';
        widthInput.step = '20';
        widthInput.placeholder = 'Ширина холста';
        widthInput.addEventListener('change', (e) => {
            this.canvasWidth = parseInt(e.target.value) || 1200;
            this.draw();
        });

        const heightInput = document.createElement('input');
        heightInput.type = 'number';
        heightInput.value = this.canvasHeight;
        heightInput.min = '300';
        heightInput.max = '3000';
        heightInput.step = '20';
        heightInput.placeholder = 'Высота холста';
        heightInput.addEventListener('change', (e) => {
            this.canvasHeight = parseInt(e.target.value) || 800;
            this.draw();
        });

        const zoomInBtn = document.createElement('button');
        zoomInBtn.textContent = '🔍+';
        zoomInBtn.className = 'tool-btn';
        zoomInBtn.addEventListener('click', () => this.zoomIn());

        const zoomOutBtn = document.createElement('button');
        zoomOutBtn.textContent = '🔍-';
        zoomOutBtn.className = 'tool-btn';
        zoomOutBtn.addEventListener('click', () => this.zoomOut());

        const zoomResetBtn = document.createElement('button');
        zoomResetBtn.textContent = '🔍=';
        zoomResetBtn.className = 'tool-btn';
        zoomResetBtn.addEventListener('click', () => this.zoomReset());

        const zoomLabel = document.createElement('span');
        zoomLabel.textContent = 'Масштаб: 100%';
        zoomLabel.id = 'zoom-label';
        zoomLabel.style.marginLeft = '10px';

        settingsPanel.appendChild(widthInput);
        settingsPanel.appendChild(heightInput);
        settingsPanel.appendChild(zoomInBtn);
        settingsPanel.appendChild(zoomOutBtn);
        settingsPanel.appendChild(zoomResetBtn);
        settingsPanel.appendChild(zoomLabel);
    }

    handleResize() {
        const rect = this.canvas.parentElement.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
        this.draw();
    }

    setupEventListeners() {
        // Добавление элементов
        document.querySelectorAll('.tool-btn[data-element]').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const type = btn.dataset.element;
                this.addElement(type);
            });
        });

        // Работа с холстом
        this.canvas.addEventListener('mousedown', (e) => this.handleCanvasMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleCanvasMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleCanvasMouseUp(e));
        this.canvas.addEventListener('dblclick', (e) => this.handleCanvasDoubleClick(e));
        this.canvas.addEventListener('wheel', (e) => this.handleCanvasWheel(e));

        // Контролы редактирования текста
        document.getElementById('increase-text-btn').addEventListener('click', () => {
            if (this.selectedElement) {
                this.selectedElement.increaseTextSize();
                this.draw();
            }
        });

        document.getElementById('decrease-text-btn').addEventListener('click', () => {
            if (this.selectedElement) {
                this.selectedElement.decreaseTextSize();
                this.draw();
            }
        });

        // Файловые операции
        document.getElementById('save-json-btn').addEventListener('click', () => this.saveJSON());
        document.getElementById('load-json-btn').addEventListener('click', () => {
            document.getElementById('json-file-input').click();
        });
        document.getElementById('save-png-btn').addEventListener('click', () => this.savePNG());
        document.getElementById('clear-btn').addEventListener('click', () => this.clearAll());

        document.getElementById('json-file-input').addEventListener('change', (e) => {
            this.loadJSON(e.target.files[0]);
            e.target.value = '';
        });

        // Клавиатура
        document.addEventListener('keydown', (e) => this.handleKeyDown(e));
    }

    addElement(type) {
        const x = 100 - this.panOffsetX;
        const y = 100 - this.panOffsetY;
        const element = new BlockSchemeElement(type, x, y);
        this.elements.push(element);
        this.selectElement(element);
        this.draw();
    }

    handleCanvasMouseDown(e) {
        const rect = this.canvas.getBoundingClientRect();
        const worldX = (e.clientX - rect.left - this.panOffsetX) / this.zoom;
        const worldY = (e.clientY - rect.top - this.panOffsetY) / this.zoom;

        // Проверяем, нажата ли средняя кнопка или Shift+левая кнопка для панорамирования
        if (e.button === 1 || (e.button === 0 && e.shiftKey)) {
            this.isPanning = true;
            this.panStartX = e.clientX;
            this.panStartY = e.clientY;
            return;
        }

        // Проверяем клик на соединение
        for (let i = this.connections.length - 1; i >= 0; i--) {
            const conn = this.connections[i];
            const fromElement = this.elements.find(el => el.id === conn.fromId);
            const toElement = this.elements.find(el => el.id === conn.toId);
            
            if (fromElement && toElement) {
                const fromPos = conn.getPointPosition(fromElement, conn.fromPoint);
                const toPos = conn.getPointPosition(toElement, conn.toPoint);
                
                if (this.isPointNearLine(worldX, worldY, fromPos, toPos, conn.waypoints, 10 / this.zoom)) {
                    this.selectConnection(conn);
                    this.draw();
                    return;
                }
            }
        }

        // Проверяем клик на элемент, точки связи и ручки изменения размера
        for (let i = this.elements.length - 1; i >= 0; i--) {
            const element = this.elements[i];
            const pointInfo = element.getPointAt(worldX, worldY, 10 / this.zoom); // Используем зум для порога

            if (pointInfo.type !== 'none') {
                this.selectElement(element); // Выбираем элемент, если клик был на нем или его точках

                if (pointInfo.type === 'connection') {
                    // Клик на точку соединения - наивысший приоритет
                    this.startConnection(element, pointInfo.point);
                    return; // Немедленно выходим
                }

                if (pointInfo.type === 'resize') {
                    // Клик на ручку изменения размера
                    this.isResizing = true;
                    this.resizingSide = pointInfo.side;
                    this.dragStartX = e.clientX;
                    this.dragStartY = e.clientY;
                    return; // Немедленно выходим
                }

                if (pointInfo.type === 'element') {
                    // Клик на сам элемент (для перетаскивания)
                    this.isDragging = true;
                    this.dragStartX = worldX - element.x;
                    this.dragStartY = worldY - element.y;
                    return; // Немедленно выходим
                }
            }
        }

        this.deselectElement();
    }

    handleCanvasMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        const worldX = (e.clientX - rect.left - this.panOffsetX) / this.zoom;
        const worldY = (e.clientY - rect.top - this.panOffsetY) / this.zoom;

        if (this.isPanning) {
            const deltaX = e.clientX - this.panStartX;
            const deltaY = e.clientY - this.panStartY;
            this.panOffsetX += deltaX;
            this.panOffsetY += deltaY;
            this.panStartX = e.clientX;
            this.panStartY = e.clientY;
            this.draw();
            return;
        }

        if (this.isDragging && this.selectedElement) {
            // Привязка к сетке
            const newX = worldX - this.dragStartX;
            const newY = worldY - this.dragStartY;
            this.selectedElement.x = Math.round(newX / GRID_SIZE) * GRID_SIZE;
            this.selectedElement.y = Math.round(newY / GRID_SIZE) * GRID_SIZE;
            this.draw();
        } else if (this.isResizing && this.selectedElement) {
            const deltaX = (e.clientX - this.dragStartX) / this.zoom;
            const deltaY = (e.clientY - this.dragStartY) / this.zoom;
            this.selectedElement.resize(this.resizingSide, deltaX, deltaY);
            this.dragStartX = e.clientX;
            this.dragStartY = e.clientY;
            this.draw();
        } else if (this.isConnecting) {
            this.draw();
            const fromElement = this.connectingFrom;
            const fromPos = this.connectingFromPoint;
            this.ctx.strokeStyle = '#4CAF50';
            this.ctx.lineWidth = 2;
            this.ctx.setLineDash([5, 5]);
            this.ctx.beginPath();
            this.ctx.moveTo(fromPos.x * this.zoom + this.panOffsetX, 
                           fromPos.y * this.zoom + this.panOffsetY);
            this.ctx.lineTo(e.clientX - rect.left, e.clientY - rect.top);
            this.ctx.stroke();
            this.ctx.setLineDash([]);
        } else if (this.isEditingConnection && this.selectedConnection) {
            const snappedX = Math.round(worldX / GRID_SIZE) * GRID_SIZE;
            const snappedY = Math.round(worldY / GRID_SIZE) * GRID_SIZE;
            
            if (this.editingConnectionWaypoints.length === 0 || 
                this.editingConnectionWaypoints[this.editingConnectionWaypoints.length - 1].x !== snappedX ||
                this.editingConnectionWaypoints[this.editingConnectionWaypoints.length - 1].y !== snappedY) {
                this.editingConnectionWaypoints.push({ x: snappedX, y: snappedY });
            }
            this.draw();
        }

        // Обновляем курсор
        if (this.selectedElement) {
            const resizeSide = this.selectedElement.getResizeHandleAtPoint(worldX, worldY, 8 / this.zoom);
            if (resizeSide) {
                const cursors = {
                    'nw': 'nw-resize', 'n': 'n-resize', 'ne': 'ne-resize',
                    'e': 'e-resize', 'se': 'se-resize', 's': 's-resize',
                    'sw': 'sw-resize', 'w': 'w-resize'
                };
                this.canvas.style.cursor = cursors[resizeSide] || 'default';
            } else {
                this.canvas.style.cursor = 'crosshair';
            }
        } else {
            this.canvas.style.cursor = this.isPanning ? 'grabbing' : 'crosshair';
        }
    }

    handleCanvasMouseUp(e) {
        const rect = this.canvas.getBoundingClientRect();
        const worldX = (e.clientX - rect.left - this.panOffsetX) / this.zoom;
        const worldY = (e.clientY - rect.top - this.panOffsetY) / this.zoom;

        if (this.isConnecting) {
            for (let element of this.elements) {
                if (element.id !== this.connectingFrom.id && element.contains(worldX, worldY)) {
                    const points = element.getConnectionPoints();
                    let closestPoint = points[0];
                    let minDistance = Infinity;

                    for (let point of points) {
                        const distance = Math.sqrt((worldX - point.x) ** 2 + (worldY - point.y) ** 2);
                        if (distance < minDistance) {
                            minDistance = distance;
                            closestPoint = point;
                        }
                    }

                    const connection = new Connection(
                        this.connectingFrom.id,
                        element.id,
                        this.connectingFromPoint.side,
                        closestPoint.side
                    );
                    this.connections.push(connection);
                    break;
                }
            }
            this.isConnecting = false;
            this.connectingFrom = null;
            this.connectingFromPoint = null;
        }

        if (this.isEditingConnection && this.selectedConnection) {
            this.selectedConnection.waypoints = this.editingConnectionWaypoints;
            this.isEditingConnection = false;
            this.editingConnectionWaypoints = [];
        }

        this.isPanning = false;
        this.isDragging = false;
        this.isResizing = false;
        this.draw();
    }

    handleCanvasDoubleClick(e) {
        const rect = this.canvas.getBoundingClientRect();
        const worldX = (e.clientX - rect.left - this.panOffsetX) / this.zoom;
        const worldY = (e.clientY - rect.top - this.panOffsetY) / this.zoom;

        for (let element of this.elements) {
            if (element.contains(worldX, worldY)) {
                this.editElementText(element);
                return;
            }
        }
    }

    handleCanvasWheel(e) {
        e.preventDefault();
        const rect = this.canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        const oldZoom = this.zoom;
        if (e.deltaY < 0) {
            this.zoomIn();
        } else {
            this.zoomOut();
        }

        // Корректируем смещение, чтобы зум происходил относительно позиции мыши
        const zoomRatio = this.zoom / oldZoom;
        this.panOffsetX = mouseX - (mouseX - this.panOffsetX) * zoomRatio;
        this.panOffsetY = mouseY - (mouseY - this.panOffsetY) * zoomRatio;

        this.draw();
    }

    handleKeyDown(e) {
        if (e.key === 'Delete') {
            if (this.selectedElement) {
                this.deleteElement(this.selectedElement);
            } else if (this.selectedConnection) {
                this.deleteConnection(this.selectedConnection);
            }
        } else if (e.key === 'Escape') {
            if (this.isEditingConnection) {
                this.isEditingConnection = false;
                this.editingConnectionWaypoints = [];
                this.draw();
            }
        } else if (e.key === 'e' && this.selectedConnection) {
            this.isEditingConnection = true;
            this.editingConnectionWaypoints = [...this.selectedConnection.waypoints];
        }
    }

    isPointNearLine(px, py, p1, p2, waypoints, threshold) {
        let points = [p1];
        if (waypoints && waypoints.length > 0) {
            points = points.concat(waypoints);
        }
        points.push(p2);

        for (let i = 0; i < points.length - 1; i++) {
            const x1 = points[i].x;
            const y1 = points[i].y;
            const x2 = points[i + 1].x;
            const y2 = points[i + 1].y;

            const distance = Math.abs((y2 - y1) * px - (x2 - x1) * py + x2 * y1 - y2 * x1) /
                           Math.sqrt((y2 - y1) ** 2 + (x2 - x1) ** 2);

            if (distance < threshold) {
                const dotProduct = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) /
                                 ((x2 - x1) ** 2 + (y2 - y1) ** 2);
                if (dotProduct >= 0 && dotProduct <= 1) {
                    return true;
                }
            }
        }
        return false;
    }

    startConnection(element, point) {
        this.isConnecting = true;
        this.connectingFrom = element;
        this.connectingFromPoint = point;
    }

    selectElement(element) {
        this.selectedElement = element;
        this.selectedConnection = null;
        this.updateToolbar();
        this.draw();
    }

    selectConnection(connection) {
        this.selectedConnection = connection;
        this.selectedElement = null;
        this.updateToolbar();
    }

    deselectElement() {
        this.selectedElement = null;
        this.selectedConnection = null;
        this.updateToolbar();
        this.draw();
    }

    deleteElement(element) {
        const index = this.elements.indexOf(element);
        if (index > -1) {
            this.elements.splice(index, 1);
        }
        this.connections = this.connections.filter(conn => {
            return conn.fromId !== element.id && conn.toId !== element.id;
        });
        this.deselectElement();
        this.draw();
    }

    deleteConnection(connection) {
        const index = this.connections.indexOf(connection);
        if (index > -1) {
            this.connections.splice(index, 1);
        }
        this.deselectElement();
        this.draw();
    }

    editElementText(element) {
        const modal = document.createElement('div');
        modal.className = 'modal show';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">Редактирование текста</div>
                <input type="text" class="modal-input" value="${element.text}" placeholder="Введите текст">
                <div class="modal-buttons">
                    <button class="modal-btn cancel">Отмена</button>
                    <button class="modal-btn save">Сохранить</button>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
        const input = modal.querySelector('.modal-input');
        input.focus();
        input.select();

        const saveBtn = modal.querySelector('.modal-btn.save');
        const cancelBtn = modal.querySelector('.modal-btn.cancel');

        const save = () => {
            element.text = input.value || element.getDefaultText(element.type);
            document.body.removeChild(modal);
            this.draw();
        };

        const cancel = () => {
            document.body.removeChild(modal);
        };

        saveBtn.addEventListener('click', save);
        cancelBtn.addEventListener('click', cancel);
        input.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') save();
        });
        input.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') cancel();
        });
    }

    updateToolbar() {
        const textControls = document.getElementById('text-controls');
        const selectedInfo = document.getElementById('selected-info');

        if (this.selectedElement) {
            textControls.style.display = 'flex';
            selectedInfo.textContent = `Выбран: ${this.selectedElement.type} (Размер текста: ${this.selectedElement.fontSize}px)`;
        } else if (this.selectedConnection) {
            textControls.style.display = 'none';
            selectedInfo.textContent = `Выбрана стрелка. Нажмите 'e' для редактирования траектории, Delete для удаления`;
        } else {
            textControls.style.display = 'none';
            selectedInfo.textContent = 'Выберите элемент для редактирования. Shift+ЛКМ или средняя кнопка для панорамирования';
        }
    }

    zoomIn() {
        if (this.zoom < MAX_ZOOM) {
            this.zoom = Math.min(MAX_ZOOM, this.zoom + ZOOM_STEP);
            this.updateZoomLabel();
        }
    }

    zoomOut() {
        if (this.zoom > MIN_ZOOM) {
            this.zoom = Math.max(MIN_ZOOM, this.zoom - ZOOM_STEP);
            this.updateZoomLabel();
        }
    }

    zoomReset() {
        this.zoom = 1;
        this.updateZoomLabel();
        this.draw();
    }

    updateZoomLabel() {
        const label = document.getElementById('zoom-label');
        if (label) {
            label.textContent = `Масштаб: ${Math.round(this.zoom * 100)}%`;
        }
    }

    draw() {
        // Очищаем холст
        this.ctx.fillStyle = '#fafafa';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Сохраняем контекст
        this.ctx.save();

        // Применяем смещение панорамирования и масштабирование
        this.ctx.translate(this.panOffsetX, this.panOffsetY);
        this.ctx.scale(this.zoom, this.zoom);

        // Рисуем границы холста
        this.drawCanvasBounds();

        // Рисуем сетку
        this.drawGrid();

        // Рисуем соединения
        for (let connection of this.connections) {
            const fromElement = this.elements.find(el => el.id === connection.fromId);
            const toElement = this.elements.find(el => el.id === connection.toId);
            
            if (fromElement && toElement) {
                const isSelected = connection === this.selectedConnection;
                
                if (isSelected) {
                    this.ctx.strokeStyle = '#4CAF50';
                    this.ctx.lineWidth = 3;
                } else {
                    this.ctx.strokeStyle = '#333333';
                    this.ctx.lineWidth = 2;
                }

                connection.draw(this.ctx, fromElement, toElement, this.zoom);

                // Рисуем точки waypoints если выбрана
                if (isSelected && connection.waypoints.length > 0) {
                    this.ctx.fillStyle = '#FF9800';
                    connection.waypoints.forEach(point => {
                        this.ctx.fillRect(point.x - 4, point.y - 4, 8, 8);
                    });
                }
            }
        }

        // Рисуем элементы
        for (let element of this.elements) {
            element.draw(this.ctx, element === this.selectedElement, this.zoom);
        }

        // Восстанавливаем контекст
        this.ctx.restore();
    }

    drawCanvasBounds() {
        this.ctx.strokeStyle = '#cccccc';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([10, 10]);
        this.ctx.strokeRect(0, 0, this.canvasWidth, this.canvasHeight);
        this.ctx.setLineDash([]);
    }

    drawGrid() {
        this.ctx.strokeStyle = '#e0e0e0';
        this.ctx.lineWidth = 0.5;

        for (let x = 0; x <= this.canvasWidth; x += GRID_SIZE) {
            this.ctx.beginPath();
            this.ctx.moveTo(x, 0);
            this.ctx.lineTo(x, this.canvasHeight);
            this.ctx.stroke();
        }

        for (let y = 0; y <= this.canvasHeight; y += GRID_SIZE) {
            this.ctx.beginPath();
            this.ctx.moveTo(0, y);
            this.ctx.lineTo(this.canvasWidth, y);
            this.ctx.stroke();
        }
    }

    saveJSON() {
        const data = {
            canvasWidth: this.canvasWidth,
            canvasHeight: this.canvasHeight,
            elements: this.elements.map(el => el.toJSON()),
            connections: this.connections.map(conn => conn.toJSON())
        };

        const json = JSON.stringify(data, null, 2);
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `blockscheme-${Date.now()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    }

    loadJSON(file) {
        if (!file) return;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const data = JSON.parse(e.target.result);
                this.canvasWidth = data.canvasWidth || 1200;
                this.canvasHeight = data.canvasHeight || 800;
                this.elements = data.elements.map(el => BlockSchemeElement.fromJSON(el));
                this.connections = data.connections.map(conn => Connection.fromJSON(conn));
                this.deselectElement();
                this.draw();
            } catch (error) {
                alert('Ошибка при загрузке файла: ' + error.message);
            }
        };
        reader.readAsText(file);
    }

    savePNG() {
        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = this.canvasWidth * this.zoom;
        tempCanvas.height = this.canvasHeight * this.zoom;
        const tempCtx = tempCanvas.getContext('2d');

        tempCtx.fillStyle = '#ffffff';
        tempCtx.fillRect(0, 0, tempCanvas.width, tempCanvas.height);

        tempCtx.save();
        tempCtx.scale(this.zoom, this.zoom);

        // Рисуем сетку
        tempCtx.strokeStyle = '#e0e0e0';
        tempCtx.lineWidth = 0.5;
        for (let x = 0; x <= this.canvasWidth; x += GRID_SIZE) {
            tempCtx.beginPath();
            tempCtx.moveTo(x, 0);
            tempCtx.lineTo(x, this.canvasHeight);
            tempCtx.stroke();
        }
        for (let y = 0; y <= this.canvasHeight; y += GRID_SIZE) {
            tempCtx.beginPath();
            tempCtx.moveTo(0, y);
            tempCtx.lineTo(this.canvasWidth, y);
            tempCtx.stroke();
        }

        // Рисуем соединения
        for (let connection of this.connections) {
            const fromElement = this.elements.find(el => el.id === connection.fromId);
            const toElement = this.elements.find(el => el.id === connection.toId);
            if (fromElement && toElement) {
                tempCtx.strokeStyle = '#333333';
                tempCtx.lineWidth = 2;
                connection.draw(tempCtx, fromElement, toElement, 1);
            }
        }

        // Рисуем элементы
        for (let element of this.elements) {
            element.draw(tempCtx, false, 1);
        }

        tempCtx.restore();

        tempCanvas.toBlob((blob) => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `blockscheme-${Date.now()}.png`;
            a.click();
            URL.revokeObjectURL(url);
        });
    }

    clearAll() {
        if (confirm('Вы уверены, что хотите очистить всю схему?')) {
            this.elements = [];
            this.connections = [];
            this.deselectElement();
            this.draw();
        }
    }
}

// ==================== ИНИЦИАЛИЗАЦИЯ ====================

document.addEventListener('DOMContentLoaded', () => {
    new BlockSchemeEditor();
});
