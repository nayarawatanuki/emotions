const requiredFields = ['name', 'emotion', 'response1', 'response2', 'response3', 'image_description', 'message'];
const optionKeys = ['response1', 'response2', 'response3'];

export function readActivityFields(input = {}) {
    const fields = Object.fromEntries(requiredFields.map(key => [
        key, typeof input[key] === 'string' ? input[key].trim() : '',
    ]));
    if (Object.values(fields).some(value => !value || value.length > 255)) {
        return { error: 'Preencha todos os campos de texto com até 255 caracteres.' };
    }

    const normalize = (value) => value.normalize('NFC').toLocaleLowerCase('pt-BR');
    const options = optionKeys.map(key => fields[key]);
    const distinct = new Set(options.map(normalize));
    const correct = options.find(option => normalize(option) === normalize(fields.emotion));
    if (distinct.size !== options.length || !correct) {
        return { error: 'Informe três alternativas diferentes e inclua a emoção correta em uma delas.' };
    }

    return { fields: { ...fields, emotion: correct } };
}
