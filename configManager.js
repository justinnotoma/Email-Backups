import fs from "fs"

const configFilePath = "./config.json";
export async function saveEmail(email) {
    const fileExist = fs.existsSync(configFilePath);
    // Create file and save default settings
    if (!fileExist) {
        const setting = {email: "", "folder location": ""};
        fs.writeFile(configFilePath, JSON.stringify(setting, null, 2), "utf8", async (err) => {
            if (err) throw err.message;
            else await saveEmail();
        });

        
    }

    // load settings, then update, then save
    const loadedSetting = await loadSettings;
    console.log(loadedSetting)
    const parseSetting = JSON.parse(loadedSetting);
    console.log(parseSetting)
    // fs.writeFile(configFilePath, JSON.stringify(setting, null, 2), "utf8", (err) => {
    //     if (err) throw err;
    // })
}

export const loadSettings = new Promise((resolve, reject) => {
    const settings = {email: "unknown 2", folderLocation: ""}

    const fileExist = fs.existsSync(configFilePath);
    if (fileExist) {
        fs.readFile(configFilePath, "utf8", (err, data) => {
            if (err) resolve(settings)

            const parseData = JSON.parse(data);
            settings["email"] = parseData["email"];
            settings["folderLocation"] = parseData["folder location"];
            resolve(settings);
        })
    } else resolve(settings);
})