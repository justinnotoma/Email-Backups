require('dotenv').config()
const fs = require('fs')
const nodemailer = require('nodemailer')
const choridar = require('chokidar')

function fileCheck() {
    return fs.existsSync('path.txt')
}

function fileUpdate(filePath) {
    const doesExists = fileCheck()

    // Doesn't exist
    if (doesExists === false) {
        // Create txt file
        fs.writeFile('path.txt', filePath, (err) => {
            if (err) throw err
            else console.log('path saved :)')
        })
    }

    // Does exist
    if (doesExists === true) {
        // See what the current path is
        fs.readFile('path.txt', "utf8", (err, data) => {
            if (err) throw err
                
            // See if the current path is the same as the new one
            if (data == filePath) throw {"Error": {"message": "File path is already being use", "code": 403}}
            
            // Update the file path
            fs.writeFile('path.txt', filePath, (err) => {
                if (err) throw err
                else console.log('path saved :)')
            })
        })
    }
}

async function folderReader() {
    // get the file path
    const getFilePath = () => new Promise((resolve, reject) => {
        fs.readFile('path.txt', "utf8", (err, data) => {
            if (err) return reject(err)
            resolve(data)
        })
    })

    const filePath = await getFilePath()
    
    const watcher = choridar.watch(filePath, {
        ignoreInitial: true
    })
    
    watcher.on('add', async (path) => {
        console.log(`new backup created: ${path}`)
        
        const runLoop = () => new Promise((resolve, reject) => {
            // Delay until file is fully created
            const loop = setInterval(() => {
                const stats = fs.statSync(path)
                if (stats.size > 0) clearInterval(loop)
            }, 500);

            resolve()
        })


        await runLoop()

        // Get the actully file
        const pathParts = path.split('\\')
        const newFile = pathParts[pathParts.length - 1]
        
        
        // Create/send the email containing the backup
        const transporter = nodemailer.createTransport({
            service: "gmail",
            auth: {
                user: process.env.GMAIL_USERNAME,
                pass: process.env.GMAIL_PASSWORD
            }
        })

        const date = new Date
        const todayDate = (date.getMonth() + 1) + '/' + date.getDate()

        const messageInfo = {
            from: process.env.GMAIL_USERNAME,
            to: process.env.PERSONAL_GMAIL,
            subject: `Backup ${todayDate}`,
            attachments: [
                { 
                    filename: newFile,
                    path: path 
                }
            ]
        }

        transporter.sendMail(messageInfo, async (err, info) => {
            if (err) throw err
            else {
                console.log('Backup sent: ' + info.response)
                await watcher.close()
            }
        })
    })
}

module.exports = {
    fileCheck,
    fileUpdate,
    folderReader
}