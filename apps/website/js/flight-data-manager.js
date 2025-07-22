/**
 * 航班数据管理器
 * 支持手动输入和批量导入航班数据，并导出为Excel文件
 */
class FlightDataManager {
    constructor() {
        this.flightData = [];
        this.currentHeaders = ['开始日期', '结束日期', '航班号', '出发', '到达', '出发时间', '到达时间', '计划'];
        
        // 等待DOM加载完成后初始化
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', () => this.init());
        } else {
            this.init();
        }
    }

    init() {
        this.bindEvents();
        this.updatePreview();
        this.updateStats();
        this.toggleCustomHeaderInput();
        this.loadSampleData();
    }

    bindEvents() {
        // 表单提交事件
        const flightForm = document.getElementById('flightForm');
        if (flightForm) {
            flightForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.addFlight();
            });
        }

        // 标签页切换
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.switchTab(e);
            });
        });

        // 表头选项变化
        document.querySelectorAll('input[name="headerType"]').forEach(radio => {
            radio.addEventListener('change', () => {
                this.toggleCustomHeaderInput();
            });
        });

        // 回车键快速添加
        const flightNumberInput = document.getElementById('flightNumber');
        if (flightNumberInput) {
            flightNumberInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.addFlight();
                }
            });
        }
    }

    loadSampleData() {
        const batchDataTextarea = document.getElementById('batchData');
        if (batchDataTextarea && !batchDataTextarea.value.trim()) {
            const sampleData = `2025-09-01,2025-10-25,8L9511,北京首都,拉萨贡嘎,7:10,11:25,1234567
2025-09-01,2025-10-25,FU6666,北京首都,福州长乐,21:55,00:30+1,1234567
2025-10-26,2026-03-28,FU6666,北京首都,福州长乐,22:00,00:25+1,1234567
2025-07-15,2025-09-04,HU7613,北京首都,上海浦东,7:30,10:00,246
2025-07-28,2025-09-05,HU7613,北京首都,上海浦东,7:30,10:00,135`;
            batchDataTextarea.value = sampleData;
        }
    }

    switchTab(event) {
        const targetTab = event.target.dataset.tab;
        
        // 更新按钮状态
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        event.target.classList.add('active');
        
        // 更新内容显示
        document.querySelectorAll('.tab-content').forEach(content => {
            content.classList.remove('active');
        });
        const targetContent = document.getElementById(`${targetTab}-tab`);
        if (targetContent) {
            targetContent.classList.add('active');
        }
    }

    toggleCustomHeaderInput() {
        const customHeaderRadio = document.getElementById('customHeader');
        const customHeaderInput = document.getElementById('customHeaderInput');
        
        if (customHeaderRadio && customHeaderInput) {
            if (customHeaderRadio.checked) {
                customHeaderInput.style.display = 'block';
            } else {
                customHeaderInput.style.display = 'none';
            }
        }
    }

    getHeaders() {
        const headerTypeRadio = document.querySelector('input[name="headerType"]:checked');
        if (!headerTypeRadio) return this.currentHeaders;
        
        const headerType = headerTypeRadio.value;
        
        if (headerType === 'custom') {
            const customHeadersInput = document.getElementById('customHeaders');
            if (customHeadersInput) {
                const customHeaders = customHeadersInput.value.trim();
                if (customHeaders) {
                    return customHeaders.split(',').map(header => header.trim());
                }
            }
        }
        
        return this.currentHeaders;
    }

    addFlight() {
        const flightNumber = this.getInputValue('flightNumber');
        const departure = this.getInputValue('departure');
        const arrival = this.getInputValue('arrival');
        const departureTime = this.getInputValue('departureTime');
        const arrivalTime = this.getInputValue('arrivalTime');
        const startDate = this.getInputValue('startDate');
        const endDate = this.getInputValue('endDate');
        const schedule = this.getInputValue('schedule');

        if (!flightNumber || !departure || !arrival) {
            this.showMessage('请填写必要信息：航班号、出发地、到达地', 'error');
            return;
        }

        const flight = {
            id: Date.now(),
            flightNumber,
            departure,
            arrival,
            departureTime,
            arrivalTime,
            startDate,
            endDate,
            schedule
        };

        this.flightData.push(flight);
        this.clearForm();
        this.updatePreview();
        this.updateStats();
        this.showMessage('航班信息添加成功！', 'success');
    }

    getInputValue(id) {
        const element = document.getElementById(id);
        return element ? element.value.trim() : '';
    }

    importBatchData() {
        const batchDataElement = document.getElementById('batchData');
        if (!batchDataElement) {
            this.showMessage('找不到批量导入输入框', 'error');
            return;
        }

        const batchData = batchDataElement.value.trim();
        if (!batchData) {
            this.showMessage('请输入要导入的数据', 'error');
            return;
        }

        const headers = this.getHeaders();
        const lines = batchData.split('\n').filter(line => line.trim());
        let successCount = 0;
        let errorCount = 0;

        lines.forEach((line, index) => {
            const values = line.split(',').map(val => val.trim());
            
            if (values.length < 3) { // 至少需要航班号、出发地、到达地
                errorCount++;
                console.warn(`第${index + 1}行数据格式不正确，数据不足`);
                return;
            }

            const flight = {
                id: Date.now() + index,
                startDate: values[0] || '',
                endDate: values[1] || '',
                flightNumber: values[2] || `FL${Date.now() + index}`,
                departure: values[3] || '未知',
                arrival: values[4] || '未知',
                departureTime: values[5] || '',
                arrivalTime: values[6] || '',
                schedule: values[7] || ''
            };

            this.flightData.push(flight);
            successCount++;
        });

        batchDataElement.value = '';
        this.updatePreview();
        this.updateStats();
        
        if (errorCount > 0) {
            this.showMessage(`导入完成！成功${successCount}条，失败${errorCount}条`, 'warning');
        } else {
            this.showMessage(`批量导入成功！共导入${successCount}条航班信息`, 'success');
        }
    }

    updatePreview() {
        const tbody = document.querySelector('#dataTable tbody');
        const emptyState = document.getElementById('emptyState');
        const dataTable = document.getElementById('dataTable');
        
        if (!tbody) return;

        if (this.flightData.length === 0) {
            tbody.innerHTML = `<tr><td colspan="10" style="text-align: center; padding: 20px; color: #666;">暂无数据</td></tr>`;
            if (emptyState) emptyState.style.display = 'block';
            if (dataTable) dataTable.style.display = 'none';
            return;
        }

        if (emptyState) emptyState.style.display = 'none';
        if (dataTable) dataTable.style.display = 'table';

        tbody.innerHTML = this.flightData.map((flight, index) => `
            <tr>
                <td>${index + 1}</td>
                <td>${flight.startDate || ''}</td>
                <td>${flight.endDate || ''}</td>
                <td><strong>${flight.flightNumber || ''}</strong></td>
                <td>${flight.departure || ''}</td>
                <td>${flight.arrival || ''}</td>
                <td>${flight.departureTime || ''}</td>
                <td>${flight.arrivalTime || ''}</td>
                <td>${flight.schedule || ''}</td>
                <td>
                    <button class="delete-btn" onclick="flightManager.deleteFlight(${flight.id})">
                        删除
                    </button>
                </td>
            </tr>
        `).join('');
    }

    deleteFlight(id) {
        this.flightData = this.flightData.filter(flight => flight.id !== id);
        this.updatePreview();
        this.updateStats();
        this.showMessage('航班信息已删除', 'success');
    }

    clearAllData() {
        if (this.flightData.length === 0) {
            this.showMessage('当前没有数据需要清空', 'warning');
            return;
        }

        if (confirm('确定要清空所有航班数据吗？此操作不可恢复。')) {
            this.flightData = [];
            this.updatePreview();
            this.updateStats();
            this.showMessage('所有数据已清空', 'success');
        }
    }

    clearForm() {
        const form = document.getElementById('flightForm');
        if (form) {
            form.reset();
        }
    }

    updateStats() {
        const dataCount = document.getElementById('dataCount');
        const exportBtn = document.getElementById('exportBtn');
        
        if (dataCount) {
            dataCount.textContent = this.flightData.length;
        }
        
        if (exportBtn) {
            exportBtn.disabled = this.flightData.length === 0;
        }
    }

    exportToExcel() {
        if (this.flightData.length === 0) {
            this.showMessage('没有数据可以导出', 'warning');
            return;
        }

        try {
            // 准备导出数据
            const exportData = this.flightData.map(flight => ({
                '开始日期': flight.startDate || '',
                '结束日期': flight.endDate || '',
                '航班号': flight.flightNumber || '',
                '出发': flight.departure || '',
                '到达': flight.arrival || '',
                '出发时间': flight.departureTime || '',
                '到达时间': flight.arrivalTime || '',
                '计划': flight.schedule || ''
            }));

            // 创建工作簿
            const wb = XLSX.utils.book_new();
            const ws = XLSX.utils.json_to_sheet(exportData);

            // 设置列宽
            const colWidths = [
                { wch: 12 }, // 开始日期
                { wch: 12 }, // 结束日期
                { wch: 12 }, // 航班号
                { wch: 15 }, // 出发
                { wch: 15 }, // 到达
                { wch: 12 }, // 出发时间
                { wch: 12 }, // 到达时间
                { wch: 10 }  // 计划
            ];
            ws['!cols'] = colWidths;

            // 添加工作表
            XLSX.utils.book_append_sheet(wb, ws, '航班数据');

            // 导出文件
            const fileName = `航班数据_${new Date().toISOString().slice(0, 10)}.xlsx`;
            XLSX.writeFile(wb, fileName);

            this.showMessage(`Excel文件已导出：${fileName}`, 'success');
        } catch (error) {
            console.error('导出Excel时发生错误:', error);
            this.showMessage('导出Excel时发生错误，请重试', 'error');
        }
    }

    previewImportData() {
        const batchDataElement = document.getElementById('batchData');
        if (!batchDataElement) {
            this.showMessage('找不到批量导入输入框', 'error');
            return;
        }

        const batchData = batchDataElement.value.trim();
        if (!batchData) {
            this.showMessage('请输入要预览的数据', 'error');
            return;
        }
        
        const lines = batchData.split('\n').filter(line => line.trim());
        this.showMessage(`预览：共${lines.length}行数据`, 'info');
    }

    showMessage(message, type = 'info') {
        // 移除现有消息
        const existingMessage = document.querySelector('.message');
        if (existingMessage) {
            existingMessage.remove();
        }

        // 创建新消息
        const messageDiv = document.createElement('div');
        messageDiv.className = `message message-${type}`;
        messageDiv.textContent = message;

        // 添加样式
        messageDiv.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 12px 20px;
            border-radius: 6px;
            color: white;
            font-weight: 500;
            z-index: 1000;
            animation: slideIn 0.3s ease;
            max-width: 300px;
            word-wrap: break-word;
        `;

        // 根据类型设置背景色
        const colors = {
            success: '#27ae60',
            error: '#e74c3c',
            warning: '#f39c12',
            info: '#3498db'
        };
        messageDiv.style.backgroundColor = colors[type] || colors.info;

        document.body.appendChild(messageDiv);

        // 3秒后自动移除
        setTimeout(() => {
            if (messageDiv.parentNode) {
                messageDiv.style.animation = 'slideOut 0.3s ease';
                setTimeout(() => {
                    if (messageDiv.parentNode) {
                        messageDiv.remove();
                    }
                }, 300);
            }
        }, 3000);
    }
}

// 添加动画样式
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }

    .delete-btn {
        background: #e74c3c;
        color: white;
        border: none;
        padding: 4px 8px;
        border-radius: 4px;
        cursor: pointer;
        font-size: 12px;
    }

    .delete-btn:hover {
        background: #c0392b;
    }
`;
document.head.appendChild(style);

// 初始化应用
let flightManager;

// 等待DOM加载完成
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        flightManager = new FlightDataManager();
    });
} else {
    flightManager = new FlightDataManager();
}

// 全局函数供HTML调用
window.importBatchData = function() {
    if (flightManager) {
        flightManager.importBatchData();
    }
};

window.exportToExcel = function() {
    if (flightManager) {
        flightManager.exportToExcel();
    }
};

window.clearAllData = function() {
    if (flightManager) {
        flightManager.clearAllData();
    }
};

window.previewImportData = function() {
    if (flightManager) {
        flightManager.previewImportData();
    }
};