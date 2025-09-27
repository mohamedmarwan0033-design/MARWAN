const express = require('express');
const cors = require('cors');
const axios = require('axios');

const app = express();

// تفعيل CORS للسماح بالطلبات من أي نطاق
app.use(cors());
app.use(express.json());

// نقطة النهاية الرئيسية لعرض معلومات الخادم
app.get('/', (req, res) => {
    res.json({
        "endpoints": {
            "/api/websocket": "GET - جلب رابط WebSocket",
            "/health": "GET - فحص حالة الخادم"
        },
        "service": "WebSocket Proxy Server on Vercel",
        "version": "1.0.0"
    });
});

// نقطة النهاية لجلب رابط WebSocket
app.get('/api/websocket', async (req, res) => {
    try {
        console.log('طلب جديد لجلب رابط WebSocket...');
        
        // الرابط الأساسي للموقع
        const targetUrl = 'https://thanosx.icu/MOHAMEDMARWAN13-tok/?id=68d3e192-6f54-8328-b8cc-f029f8f2a6f2';
        
        // إرسال طلب GET للموقع
        const response = await axios.get(targetUrl, {
            timeout: 10000, // مهلة زمنية 10 ثوانٍ
            headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
            }
        });
        
        console.log('تم استلام الرد من الموقع:', response.status);
        
        // محاولة تحليل الرد كـ JSON
        let data;
        if (typeof response.data === 'string') {
            try {
                data = JSON.parse(response.data);
            } catch (parseError) {
                console.error('خطأ في تحليل JSON:', parseError);
                return res.status(500).json({
                    error: 'فشل في تحليل البيانات المستلمة من الموقع',
                    details: parseError.message
                });
            }
        } else {
            data = response.data;
        }
        
        // التحقق من وجود رابط WebSocket
        if (data && data.token) {
            console.log('تم العثور على رابط WebSocket:', data.token);
            
            // إرجاع الرابط للعميل
            res.json({
                success: true,
                token: data.token,
                timestamp: new Date().toISOString()
            });
        } else {
            console.error('لم يتم العثور على رابط WebSocket في البيانات:', data);
            res.status(404).json({
                error: 'لم يتم العثور على رابط WebSocket في البيانات المستلمة',
                receivedData: data
            });
        }
        
    } catch (error) {
        console.error('خطأ في جلب رابط WebSocket:', error.message);
        
        // تحديد نوع الخطأ وإرجاع رد مناسب
        if (error.code === 'ECONNABORTED') {
            res.status(408).json({
                error: 'انتهت المهلة الزمنية للاتصال بالموقع',
                details: error.message
            });
        } else if (error.response) {
            res.status(error.response.status).json({
                error: 'خطأ في الاستجابة من الموقع',
                status: error.response.status,
                details: error.message
            });
        } else {
            res.status(500).json({
                error: 'خطأ داخلي في الخادم',
                details: error.message
            });
        }
    }
});

// نقطة النهاية لفحص حالة الخادم
app.get('/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        service: 'WebSocket Proxy Server on Vercel',
        version: '1.0.0'
    });
});

// معالجة الإشارات لإغلاق الخادم بشكل صحيح (هذه الأجزاء لن تعمل في بيئة Serverless لكن لا ضرر من إبقائها)
process.on('SIGINT', () => {
    console.log('\nتم استلام إشارة SIGINT. إغلاق الخادم...');
    process.exit(0);
});

process.on('SIGTERM', () => {
    console.log('\nتم استلام إشارة SIGTERM. إغلاق الخادم...');
    process.exit(0);
});

// تصدير التطبيق ليعمل كدالة Serverless على Vercel
module.exports = app;
