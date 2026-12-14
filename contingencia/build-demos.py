from argparse import ArgumentParser
from pathlib import Path
from shutil import copy2, copytree
from subprocess import run
from tempfile import TemporaryDirectory

SOURCE = Path(__file__).resolve().parent


def configure_home(home):
    content = home.read_text()
    content = "import DemoProfilePicker from '../../../DemoProfilePicker';\n" + content
    content = content.replace(
        "    async function openDemo(role) {",
        """    const [profiles, setProfiles] = useState(null);

    async function chooseProfile() {
        setError('');
        setPending(true);
        try {
            const { data } = await api.get('/api/demo/profiles');
            setProfiles(data);
        } catch {
            setError('Não foi possível carregar os perfis. Tente novamente.');
        } finally {
            setPending(false);
        }
    }

    async function openDemo(role, profileId) {""",
    ).replace("{ role });", "{ role, profileId });")
    content = content.replace(
        "onClick={() => openDemo('child')}",
        "aria-expanded={Boolean(profiles)} onClick={chooseProfile}",
    )
    marker = "onClick={() => openDemo('professional')}"
    index = content.index(marker)
    closing = content.index("</", index)
    insert = content.index(">", closing) + 1
    spacing = content[content.rfind("\n", 0, closing) + 1:closing]
    content = content[:insert] + f"""
{spacing}{{profiles && <DemoProfilePicker profiles={{profiles}} pending={{pending}}
{spacing}    onChoose={{(profileId) => openDemo('child', profileId)}} />}}""" + content[insert:]
    home.write_text(content)


def build(version, repo, output):
    with TemporaryDirectory(prefix=f'emotions-demo-{version}-') as temporary:
        stage = Path(temporary)
        archive = run(['git', 'archive', 'HEAD'], cwd=repo, check=True, capture_output=True).stdout
        run(['tar', '-xf', '-', '-C', temporary], input=archive, check=True)
        (stage / 'node_modules').symlink_to(repo / 'node_modules', target_is_directory=True)
        entry = stage / 'src/index.js'
        entry.write_text("import './demo-adapter';\n" + entry.read_text().replace('BrowserRouter', 'HashRouter'))
        copy2(SOURCE / 'mock.js', stage / 'src/demo-adapter.js')
        copy2(SOURCE / 'DemoProfilePicker.jsx', stage / 'src/DemoProfilePicker.jsx')
        copytree(SOURCE / 'demo-data', stage / 'src/demo-data')
        configure_home(stage / 'src/frontend/pages/Home/index.js')
        (stage / '.env.production.local').write_text(
            f'PUBLIC_URL=/emotions/demos/{version}/\n'
            'REACT_APP_DEMO_MODE=true\n'
            'REACT_APP_SAME_ORIGIN=true\n'
        )
        run(['npm', 'run', 'build'], cwd=stage, check=True)
        index = stage / 'build/index.html'
        page = index.read_text()
        start = page.find('<link rel="stylesheet" href="https://stackpath.bootstrapcdn.com/bootstrap/')
        if start >= 0:
            end = page.index('>', start)
            page = page[:start] + '<link rel="stylesheet" href="../../contingencia/media/bootstrap.min.css">' + page[end + 1:]
        index.write_text(page)
        copytree(stage / 'build', output / 'demos' / version, dirs_exist_ok=True)


parser = ArgumentParser()
parser.add_argument('legacy', type=Path)
parser.add_argument('tcc', type=Path)
parser.add_argument('--output', type=Path, default=SOURCE.parent)
args = parser.parse_args()
build('legacy', args.legacy.resolve(), args.output)
build('tcc', args.tcc.resolve(), args.output)
