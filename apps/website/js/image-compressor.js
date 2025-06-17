/**
 * 图片压缩工具的主要JavaScript逻辑
 */

// 确保在DOM加载完成后初始化Vue应用
document.addEventListener('DOMContentLoaded', function() {
    // 获取Vue全局对象
    const { createApp, ref, reactive, computed, onMounted, onUnmounted } = Vue;

    // 创建Vue应用
    const imageCompressorApp = {
        setup() {
            // 图片列表
            const images = ref([]);
            
            // 压缩设置
            const quality = ref(0.7); // 默认压缩质量70%
            const maxWidth = ref(1920); // 默认最大宽度
            const maxHeight = ref(1080); // 默认最大高度
            const outputFormat = ref(''); // 默认保持原格式
            
            // UI状态
            const isDragging = ref(false);
            const isProcessing = ref(false);
            const previewModalVisible = ref(false);
            const currentPreviewImage = ref(null);
            
            // 计算属性：是否有已压缩的图片
            const hasCompressedImages = computed(() => {
                return images.value.some(img => img.compressed);
            });
            
            /**
             * 处理文件选择
             * @param {Event} event - 文件选择事件
             */
            const handleFileSelect = (event) => {
                const files = event.target.files;
                if (files && files.length > 0) {
                    addFiles(files);
                }
                // 重置文件输入，以便可以再次选择相同的文件
                event.target.value = '';
            };
            
            /**
             * 处理拖放
             * @param {DragEvent} event - 拖放事件
             */
            const handleDrop = (event) => {
                isDragging.value = false;
                const files = event.dataTransfer.files;
                if (files && files.length > 0) {
                    addFiles(files);
                }
            };
            
            /**
             * 添加文件到列表
             * @param {FileList} files - 文件列表
             */
            const addFiles = (files) => {
                for (let i = 0; i < files.length; i++) {
                    const file = files[i];
                    // 检查是否为图片文件
                    if (!file.type.startsWith('image/')) {
                        continue;
                    }
                    
                    // 创建预览
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        images.value.push({
                            file: file,
                            preview: e.target.result,
                            compressed: false,
                            compressedBlob: null,
                            compressedPreview: null,
                            compressedSize: 0,
                            processing: false,
                            progress: 0
                        });
                    };
                    reader.readAsDataURL(file);
                }
            };
            
            /**
             * 压缩单个图片
             * @param {Object} image - 图片对象
             * @param {Number} index - 图片索引
             * @returns {Promise} - 压缩完成的Promise
             */
            const compressImage = async (image, index) => {
                if (image.processing || image.compressed) {
                    return;
                }
                
                // 更新状态
                image.processing = true;
                image.progress = 0;
                
                try {
                    // 检查imageCompression是否已定义
                    if (typeof imageCompression === 'undefined') {
                        throw new Error('图片压缩库未加载，请刷新页面重试');
                    }
                    
                    // 创建图片对象以获取原始宽高
                    const img = new Image();
                    img.src = image.preview;
                    
                    await new Promise((resolve) => {
                        img.onload = resolve;
                    });
                    
                    // 计算保持原始比例的新尺寸
                    let newWidth, newHeight;
                    const aspectRatio = img.width / img.height;
                    
                    if (maxWidth.value > 0 || maxHeight.value > 0) {
                        if (maxWidth.value > 0 && maxHeight.value > 0) {
                            // 如果同时设置了宽度和高度，选择适合的一个保持比例
                            if (img.width / maxWidth.value > img.height / maxHeight.value) {
                                newWidth = maxWidth.value;
                                newHeight = Math.round(newWidth / aspectRatio);
                            } else {
                                newHeight = maxHeight.value;
                                newWidth = Math.round(newHeight * aspectRatio);
                            }
                        } else if (maxWidth.value > 0) {
                            // 只设置了宽度
                            newWidth = Math.min(maxWidth.value, img.width);
                            newHeight = Math.round(newWidth / aspectRatio);
                        } else {
                            // 只设置了高度
                            newHeight = Math.min(maxHeight.value, img.height);
                            newWidth = Math.round(newHeight * aspectRatio);
                        }
                    } else {
                        // 没有设置限制，使用原始尺寸
                        newWidth = img.width;
                        newHeight = img.height;
                    }
                    
                    // 准备压缩选项
                    const options = {
                        maxSizeMB: 10, // 最大文件大小，这里设置一个较大的值，主要由质量控制
                        maxWidthOrHeight: Math.max(newWidth, newHeight),
                        useWebWorker: true,
                        fileType: outputFormat.value || undefined,
                        quality: quality.value,
                        onProgress: (percent) => {
                            image.progress = percent;
                        }
                    };
                    
                    // 执行压缩
                    const compressedBlob = await imageCompression(image.file, options);
                    
                    // 创建压缩后的预览
                    const compressedPreview = await imageCompression.getDataUrlFromFile(compressedBlob);
                    
                    // 更新图片对象
                    images.value[index] = {
                        ...image,
                        compressed: true,
                        compressedBlob,
                        compressedPreview,
                        compressedSize: compressedBlob.size,
                        processing: false,
                        progress: 100
                    };
                } catch (error) {
                    console.error('压缩失败:', error);
                    // 重置处理状态
                    images.value[index] = {
                        ...image,
                        processing: false,
                        progress: 0
                    };
                    alert(`压缩图片 "${image.file.name}" 失败: ${error.message}`);
                }
            };
            
            /**
             * 批量压缩所有图片
             */
            const compressAll = async () => {
                if (isProcessing.value) return;
                
                isProcessing.value = true;
                
                try {
                    // 使用Promise.all并行处理所有图片
                    const compressionTasks = images.value.map((image, index) => {
                        if (!image.compressed && !image.processing) {
                            return compressImage(image, index);
                        }
                        return Promise.resolve();
                    });
                    
                    await Promise.all(compressionTasks);
                } catch (error) {
                    console.error('批量压缩失败:', error);
                    alert(`批量压缩失败: ${error.message}`);
                } finally {
                    isProcessing.value = false;
                }
            };
            
            /**
             * 下载单个压缩后的图片
             * @param {Object} image - 图片对象
             */
            const downloadImage = (image) => {
                if (!image.compressed) return;
                
                // 获取文件扩展名
                let fileName = image.file.name;
                let fileExt = fileName.split('.').pop().toLowerCase();
                
                // 如果更改了输出格式，更新文件扩展名
                if (outputFormat.value) {
                    const newExt = outputFormat.value.split('/')[1];
                    fileName = fileName.substring(0, fileName.lastIndexOf('.')) + '_compressed.' + newExt;
                } else {
                    fileName = fileName.substring(0, fileName.lastIndexOf('.')) + '_compressed.' + fileExt;
                }
                
                // 下载文件
                saveAs(image.compressedBlob, fileName);
            };
            
            /**
             * 批量下载所有压缩后的图片
             */
            const downloadAll = async () => {
                if (!hasCompressedImages.value || isProcessing.value) return;
                
                isProcessing.value = true;
                
                try {
                    // 创建一个ZIP文件
                    const zip = new JSZip();
                    const compressedImages = images.value.filter(img => img.compressed);
                    
                    // 添加所有压缩后的图片到ZIP
                    compressedImages.forEach(image => {
                        let fileName = image.file.name;
                        let fileExt = fileName.split('.').pop().toLowerCase();
                        
                        // 如果更改了输出格式，更新文件扩展名
                        if (outputFormat.value) {
                            const newExt = outputFormat.value.split('/')[1];
                            fileName = fileName.substring(0, fileName.lastIndexOf('.')) + '.' + newExt;
                        } else {
                            fileName = fileName.substring(0, fileName.lastIndexOf('.')) + '.' + fileExt;
                        }
                        
                        zip.file(fileName, image.compressedBlob);
                    });
                    
                    // 生成ZIP文件
                    const zipBlob = await zip.generateAsync({ type: 'blob' });
                    
                    // 下载ZIP文件
                    saveAs(zipBlob, 'compressed_images.zip');
                } catch (error) {
                    console.error('批量下载失败:', error);
                    alert(`批量下载失败: ${error.message}`);
                } finally {
                    isProcessing.value = false;
                }
            };
            
            /**
             * 预览图片对比
             * @param {Object} image - 图片对象
             */
            const previewImage = (image) => {
                if (!image.compressed) return;
                
                currentPreviewImage.value = image;
                previewModalVisible.value = true;
            };
            
            /**
             * 从列表中移除图片
             * @param {Number} index - 图片索引
             */
            const removeImage = (index) => {
                if (images.value[index].processing) return;
                images.value.splice(index, 1);
            };
            
            /**
             * 清除所有图片
             */
            const clearAll = () => {
                if (isProcessing.value) return;
                images.value = [];
            };
            
            /**
             * 格式化文件大小
             * @param {Number} bytes - 字节数
             * @returns {String} - 格式化后的大小
             */
            const formatFileSize = (bytes) => {
                if (bytes === 0) return '0 Bytes';
                
                const k = 1024;
                const sizes = ['Bytes', 'KB', 'MB', 'GB'];
                const i = Math.floor(Math.log(bytes) / Math.log(k));
                
                return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
            };
            
            /**
             * 计算压缩减少的百分比
             * @param {Object} image - 图片对象
             * @returns {Number} - 减少的百分比
             */
            const calculateReduction = (image) => {
                if (!image.compressed) return 0;
                
                const reduction = ((image.file.size - image.compressedSize) / image.file.size) * 100;
                return Math.round(reduction);
            };
            
            return {
                // 数据
                images,
                quality,
                maxWidth,
                maxHeight,
                outputFormat,
                isDragging,
                isProcessing,
                previewModalVisible,
                currentPreviewImage,
                hasCompressedImages,
                
                // 方法
                handleFileSelect,
                handleDrop,
                compressImage,
                compressAll,
                downloadImage,
                downloadAll,
                previewImage,
                removeImage,
                clearAll,
                formatFileSize,
                calculateReduction
            };
        }
    };

    // 获取Vue实例
    const app = Vue.createApp(imageCompressorApp);
    
    // 挂载到app元素
    app.mount('#app');
});