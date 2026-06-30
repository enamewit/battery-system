const fs = require('fs');
const FormData = require('form-data');
const http = require('http');

const testCSV = `pack_code,soc,soh,voltage,current,record_time,temp_max,temp_min,internal_resistance
NASA_B0005,85.5,95.0,3.8,1.2,2023-01-01 10:00:00,25.5,22.3,0.045
NASA_B0005,82.3,94.5,3.7,0.8,2023-01-02 10:00:00,26.1,23.1,0.046
NASA_B0005,78.1,93.8,3.6,0.5,2023-01-03 10:00:00,27.0,23.5,0.047
NASA_B0006,88.7,96.0,3.9,0.5,2023-01-01 10:00:00,24.5,21.5,0.043
NASA_B0006,85.4,95.2,3.8,0.9,2023-01-02 10:00:00,25.0,22.0,0.044`;

console.log('测试CSV内容：');
console.log(testCSV);
console.log('');

const form = new FormData();
form.append('file', testCSV, { filename: 'test_upload.csv', contentType: 'text/csv' });

const options = {
    hostname: 'localhost',
    port: 8081,
    path: '/data/upload',
    method: 'POST',
    headers: form.getHeaders()
};

console.log('发送请求到：http://localhost:8081/data/upload');

const req = http.request(options, (res) => {
    let data = '';

    console.log('响应状态码：', res.statusCode);
    console.log('响应头：', res.headers);

    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        console.log('响应内容：', data);

        try {
            const result = JSON.parse(data);
            console.log('解析后的JSON：', JSON.stringify(result, null, 2));
        } catch (e) {
            console.log('JSON解析失败：', e.message);
        }
    });
});

req.on('error', (e) => {
    console.error('请求错误：', e.message);
});

form.pipe(req);
