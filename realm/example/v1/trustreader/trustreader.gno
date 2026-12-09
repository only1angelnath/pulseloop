// Package trustreader is a small example of reading PulseLoop from another realm.
//
// It imports pulse/v2 and turns the vouches a member realm has received into a
// plain community signal. Vouches are stored per member realm path, and any
// wallet can vouch, so the signal is not proof that a project is safe.
package trustreader

import (
	"strconv"
	"strings"

	"gno.land/r/g18utprklrkcj0ayw4f7jhnrpq6a5j5fncf9ld2t/pulseloop/pulse/v2"
)

const (
	page       = 50
	maxShown   = 10
	maxVouches = 300
)

// Vouch is one vouch received by a member realm.
type Vouch struct {
	Voter string
	Note  string
	At    int64
}

// Count returns how many vouches the member realm at path has received.
// A path that is not in the loop has none.
func Count(path string) int {
	return pulse.VouchCount(path)
}

// Alive reports whether the member realm checked in during the last 30 days.
func Alive(path string) bool {
	return pulse.Alive(path)
}

// All reads every vouch of the member realm at path, a page at a time.
func All(path string) []Vouch {
	var out []Vouch
	for offset := 0; offset < maxVouches; offset += page {
		lines := pulse.VouchList(path, offset, page)
		if lines == "" {
			break
		}
		for _, line := range strings.Split(strings.TrimSpace(lines), "\n") {
			if v, ok := parse(line); ok {
				out = append(out, v)
			}
		}
	}
	return out
}

// parse reads one line: voter address, tab, note, tab, unix time.
func parse(line string) (Vouch, bool) {
	parts := strings.Split(line, "\t")
	if len(parts) < 3 {
		return Vouch{}, false
	}
	at, err := strconv.ParseInt(parts[len(parts)-1], 10, 64)
	if err != nil {
		return Vouch{}, false
	}
	return Vouch{
		Voter: parts[0],
		Note:  strings.Join(parts[1:len(parts)-1], " "),
		At:    at,
	}, true
}

// Render shows the signal for the member realm at path.
func Render(path string) string {
	if path == "" {
		return "# Trust reader\n\nOpen this page with the path of a member realm after a colon."
	}
	out := "# " + path + "\n\n"
	out += "Vouches received: " + strconv.Itoa(Count(path)) + "\n\n"
	if Alive(path) {
		out += "Checked in during the last 30 days.\n\n"
	} else {
		out += "No check-in in the last 30 days.\n\n"
	}
	for i, v := range All(path) {
		if i == maxShown {
			break
		}
		out += "- " + v.Voter + ": " + v.Note + "\n"
	}
	return out
}
