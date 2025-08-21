import { ElMessage } from 'element-plus';

/**
 * 下载文件的通用方法
 * @param blob 文件流数据
 * @param fileName 文件名，如果不提供则使用时间戳生成
 * @param fileExtension 文件扩展名，默认为 'zip'
 */
export function downloadFile(
  blob: Blob,
  fileName?: string,
  fileExtension: string = 'zip'
): void {
  try {
    // 如果没有提供文件名，则生成时间戳文件名
    if (!fileName) {
      const now = new Date();
      const timestamp = now.getFullYear().toString() +
        (now.getMonth() + 1).toString().padStart(2, '0') +
        now.getDate().toString().padStart(2, '0') +
        now.getHours().toString().padStart(2, '0') +
        now.getMinutes().toString().padStart(2, '0') +
        now.getSeconds().toString().padStart(2, '0');
      
      fileName = `download_${timestamp}`;
    }
    
    // 确保文件名包含扩展名
    const fullFileName = fileName.includes('.') ? fileName : `${fileName}.${fileExtension}`;
    
    // 创建下载链接
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fullFileName;
    
    // 触发下载
    document.body.appendChild(link);
    link.click();
    
    // 清理
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
    ElMessage.success('文件下载成功');
  } catch (error) {
    console.error('文件下载失败:', error);
    ElMessage.error('文件下载失败，请重试');
  }
}

/**
 * 处理API响应并下载文件
 * @param response API响应数据
 * @param fileName 文件名
 * @param fileExtension 文件扩展名
 */
export function handleDownloadResponse(
  response: unknown,
  fileName?: string,
  fileExtension?: string
): void {
  if (response instanceof Blob) {
    downloadFile(response, fileName, fileExtension);
  } else {
    console.log('下载响应:', response);
    ElMessage.error('下载失败，响应格式不正确');
  }
}